export interface ContactSubmissionPayload {
  readonly name: string;
  readonly email: string;
  readonly subject?: string;
  readonly message: string;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export const CONTACT_BACKEND_CONFIG = {
  enabled: process.env.NEXT_PUBLIC_CONTACT_BACKEND_ENABLED === 'true',
  unavailableReason:
    'Contact form delivery is prepared for Phase 06 backend integration and is currently disabled so messages are never silently discarded.',
} as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

export function isSafeHttpOrLocalAssetPath(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.includes('\\')) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  return isValidHttpUrl(trimmed);
}

export function validateContactInput(
  payload: ContactSubmissionPayload,
): { valid: boolean; errors: ContactValidationErrors } {
  const errors: ContactValidationErrors = {};
  const name = payload.name.trim();
  const email = payload.email.trim();
  const subject = (payload.subject ?? '').trim();
  const message = payload.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter at least 2 characters for your name.';
  } else if (name.length > 120) {
    errors.name = 'Name must be 120 characters or fewer.';
  }

  if (!email) {
    errors.email = 'Please enter an email address.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (subject.length > 160) {
    errors.subject = 'Subject must be 160 characters or fewer.';
  }

  if (message.length < 10) {
    errors.message = 'Please enter a message of at least 10 characters.';
  } else if (message.length > 3000) {
    errors.message = 'Message must be 3,000 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
