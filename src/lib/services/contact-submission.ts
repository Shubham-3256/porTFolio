import crypto from 'node:crypto';
import { isServiceRoleConfigured } from '@/lib/supabase/config';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { contactApiSubmissionSchema } from '@/lib/validation/schemas';

export interface ContactSubmissionResult {
  readonly ok: boolean;
  readonly statusCode: number;
  readonly message: string;
  readonly notificationSent?: boolean;
  readonly fieldErrors?: Record<string, string>;
}

const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_SECONDS = 900; // 15 minutes

export function hashClientIp(rawIp: string): string {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 16) || 'vi-contact';
  return crypto
    .createHash('sha256')
    .update(`${salt}:${rawIp}`)
    .digest('hex');
}

async function sendOptionalEmailNotification(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  const resendKey = (process.env.RESEND_API_KEY ?? '').trim();
  const toEmail = (process.env.CONTACT_NOTIFICATION_TO ?? '').trim();
  const fromEmail = (process.env.CONTACT_NOTIFICATION_FROM ?? '').trim();

  if (!resendKey || !toEmail || !fromEmail) {
    return false;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: input.email,
        subject: `[Portfolio Inquiry] ${input.subject || `Message from ${input.name}`}`,
        text: `Sender: ${input.name} <${input.email}>\nSubject: ${input.subject || '(None)'}\n\n${input.message}`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function processPublicContactSubmission(input: {
  rawBody: unknown;
  clientIp: string;
  userAgent: string;
}): Promise<ContactSubmissionResult> {
  const parsed = contactApiSubmissionSchema.safeParse(input.rawBody);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      statusCode: 400,
      message: 'Please review the highlighted fields before submitting.',
      fieldErrors,
    };
  }

  // Silently discard honeypot bot submissions without hitting database
  if (parsed.data.website.trim().length > 0) {
    return {
      ok: true,
      statusCode: 200,
      message: 'Message received.',
      notificationSent: false,
    };
  }

  if (!isServiceRoleConfigured()) {
    return {
      ok: false,
      statusCode: 503,
      message: 'Contact form submissions are currently unavailable.',
    };
  }

  const adminClient = createSupabaseAdminClient();

  // Verify site settings explicitly permit contact submissions
  const { data: settings, error: settingsError } = await adminClient
    .from('site_settings')
    .select('contact_enabled')
    .eq('setting_key', 'default')
    .maybeSingle();

  if (settingsError || !(settings?.contact_enabled ?? process.env.NEXT_PUBLIC_CONTACT_BACKEND_ENABLED === 'true')) {
    return {
      ok: false,
      statusCode: 503,
      message: 'Direct inquiry submissions are currently paused.',
    };
  }

  const ipHash = hashClientIp(input.clientIp);

  const { data: allowed, error: rlErr } = await adminClient.rpc(
    'check_and_increment_contact_rate_limit',
    {
      p_ip_hash: ipHash,
      p_max_requests: RATE_LIMIT_MAX_REQUESTS,
      p_window_seconds: RATE_LIMIT_WINDOW_SECONDS,
    },
  );

  if (rlErr) {
    return {
      ok: false,
      statusCode: 500,
      message: 'Unable to process request rate verification right now.',
    };
  }

  if (allowed === false) {
    return {
      ok: false,
      statusCode: 429,
      message:
        'Too many inquiry attempts from this address. Please wait a few minutes before retrying.',
    };
  }

  const { error: insertErr } = await adminClient
    .from('contact_messages')
    .insert({
      sender_name: parsed.data.name,
      sender_email: parsed.data.email,
      subject: parsed.data.subject,
      message_body: parsed.data.message,
      status: 'unread',
      ip_hash: ipHash,
      user_agent: input.userAgent.slice(0, 300),
    });

  if (insertErr) {
    return {
      ok: false,
      statusCode: 500,
      message: 'Unable to save your message. Please try again later.',
    };
  }

  const notificationSent = await sendOptionalEmailNotification({
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  return {
    ok: true,
    statusCode: 201,
    message: 'Message received. Your inquiry has been stored for review.',
    notificationSent,
  };
}
