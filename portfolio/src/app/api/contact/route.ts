import { NextResponse, type NextRequest } from 'next/server';
import { processPublicContactSubmission } from '@/lib/services/contact-submission';

const MAX_CONTACT_BODY_BYTES = 16 * 1024; // 16 KB hard payload ceiling

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || '127.0.0.1';
  }
  return (
    request.headers.get('x-real-ip')?.trim() ||
    request.ip ||
    '127.0.0.1'
  );
}

export async function POST(request: NextRequest) {
  const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
  if (!contentType.includes('application/json')) {
    return NextResponse.json(
      { ok: false, message: 'Content-Type must be application/json.' },
      { status: 415 },
    );
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_CONTACT_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, message: 'Request payload exceeds maximum allowed size.' },
        { status: 413 },
      );
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Unable to read request payload.' },
      { status: 400 },
    );
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_CONTACT_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, message: 'Request payload exceeds maximum allowed size.' },
      { status: 413 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Invalid JSON request payload.' },
      { status: 400 },
    );
  }

  const result = await processPublicContactSubmission({
    rawBody,
    clientIp: extractClientIp(request),
    userAgent: request.headers.get('user-agent') ?? '',
  });

  return NextResponse.json(
    {
      ok: result.ok,
      message: result.message,
      notificationSent: result.notificationSent ?? false,
      fieldErrors: result.fieldErrors,
    },
    { status: result.statusCode },
  );
}
