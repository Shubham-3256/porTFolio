'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  Lock,
} from 'lucide-react';
import {
  BrutalistButton,
  BrutalistInput,
  BrutalistTextarea,
} from '@/components/ui/brutalist';
import { PROFILE_CONTENT } from '@/content/profile';
import {
  CONTACT_BACKEND_CONFIG,
  isValidEmail,
  validateContactInput,
  type ContactSubmissionPayload,
  type ContactValidationErrors,
} from '@/lib/validation/contact';

type ContactField = keyof ContactValidationErrors;

interface ContactFormState extends ContactSubmissionPayload {
  website: string; // honeypot field
}

const INITIAL_FORM: ContactFormState = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

interface ContactFormProps {
  backendEnabled?: boolean;
  contactEmail?: string;
}

export function ContactForm({
  backendEnabled = CONTACT_BACKEND_CONFIG.enabled,
  contactEmail = PROFILE_CONTENT.email,
}: ContactFormProps = {}) {
  const [values, setValues] = useState<ContactFormState>(INITIAL_FORM);
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>(
    {},
  );
  const [submittedAttempt, setSubmittedAttempt] = useState(false);
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');
  const [responseMessage, setResponseMessage] = useState<string>('');

  const validation = validateContactInput(values);
  const fallbackEmail =
    contactEmail && isValidEmail(contactEmail) ? contactEmail : '';

  const getFieldError = (field: ContactField): string | undefined => {
    if (!submittedAttempt && !touched[field]) {
      return undefined;
    }
    return validation.errors[field];
  };

  const handleFieldChange = (
    field: keyof ContactFormState,
    nextValue: string,
  ) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (status === 'success' || status === 'error') {
      setStatus('idle');
      setResponseMessage('');
    }
  };

  const handleBlur = (field: ContactField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedAttempt(true);

    if (!backendEnabled || status === 'submitting' || !validation.valid) {
      return;
    }

    setStatus('submitting');
    setResponseMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const body = (await response.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          body.message ||
            body.error ||
            'Unable to process your inquiry at the moment.',
        );
      }

      setStatus('success');
      setResponseMessage(
        body.message ||
          'Message received. Your inquiry has been stored for review.',
      );
      setValues(INITIAL_FORM);
      setTouched({});
      setSubmittedAttempt(false);
    } catch (error) {
      setStatus('error');
      setResponseMessage(
        error instanceof Error
          ? error.message
          : 'Unexpected error submitting message.',
      );
    }
  };

  const renderError = (field: ContactField) => {
    const message = getFieldError(field);
    if (!message) return null;
    return (
      <p
        id={`contact-${field}-error`}
        role="alert"
        className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] text-[var(--vi-error)]"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </p>
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Professional inquiry form"
      className="flex flex-col gap-5 border border-[var(--vi-outline-variant)] bg-[var(--vi-surface)] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--vi-outline-variant)] pb-4">
        <div className="flex flex-col gap-0.5">
          <h3 className="font-display text-lg font-medium tracking-tight text-[var(--vi-ink)]">
            Direct Inquiry
          </h3>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--vi-ink-variant)]">
            Structured project, research, and engineering correspondence
          </p>
        </div>

        {!backendEnabled && (
          <span className="inline-flex items-center gap-1.5 border border-[var(--vi-outline-variant)] bg-[var(--vi-surface-low)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--vi-ink-variant)]">
            <Lock className="h-3 w-3 text-[var(--vi-accent)]" aria-hidden="true" />
            <span>Currently Offline</span>
          </span>
        )}
      </div>

      {/* Honeypot anti-spam field — invisible to human visitors */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Leave empty</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => handleFieldChange('website', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vi-ink)]"
          >
            Name
          </label>
          <BrutalistInput
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={values.name}
            onChange={(e) => handleFieldChange('name', e.target.value)}
            onBlur={() => handleBlur('name')}
            invalid={Boolean(getFieldError('name'))}
            aria-describedby={
              getFieldError('name') ? 'contact-name-error' : undefined
            }
            placeholder="Dr. Elena Vance"
          />
          {renderError('name')}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vi-ink)]"
          >
            Email
          </label>
          <BrutalistInput
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            invalid={Boolean(getFieldError('email'))}
            aria-describedby={
              getFieldError('email') ? 'contact-email-error' : undefined
            }
            placeholder="elena@research.org"
          />
          {renderError('email')}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vi-ink)]"
        >
          Subject
        </label>
        <BrutalistInput
          id="contact-subject"
          name="subject"
          type="text"
          value={values.subject ?? ''}
          onChange={(e) => handleFieldChange('subject', e.target.value)}
          onBlur={() => handleBlur('subject')}
          invalid={Boolean(getFieldError('subject'))}
          aria-describedby={
            getFieldError('subject') ? 'contact-subject-error' : undefined
          }
          placeholder="ML architecture consulting, research inquiry, or engineering role"
        />
        {renderError('subject')}
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vi-ink)]"
        >
          Message
        </label>
        <BrutalistTextarea
          id="contact-message"
          name="message"
          rows={4}
          required
          value={values.message}
          onChange={(e) => handleFieldChange('message', e.target.value)}
          onBlur={() => handleBlur('message')}
          invalid={Boolean(getFieldError('message'))}
          aria-describedby={
            getFieldError('message') ? 'contact-message-error' : undefined
          }
          placeholder="Outline the problem space, data scale, and engineering timeline..."
          className="resize-y"
        />
        {renderError('message')}
      </div>

      {!backendEnabled && (
        <div
          role="status"
          className="flex items-start gap-2.5 border border-[var(--vi-outline-variant)] bg-[var(--vi-surface-low)] p-3.5 text-xs text-[var(--vi-ink-variant)]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vi-accent)]" aria-hidden="true" />
          <div className="flex flex-col gap-1 leading-relaxed">
            <p>
              Direct form submissions are currently offline. You may reach out
              via any listed contact channels.
            </p>
            {fallbackEmail && (
              <p className="font-mono text-[11px] text-[var(--vi-ink)]">
                Direct email:{' '}
                <a
                  href={`mailto:${fallbackEmail}`}
                  className="text-[var(--vi-accent)] underline underline-offset-4"
                >
                  {fallbackEmail}
                </a>
              </p>
            )}
          </div>
        </div>
      )}

      {status === 'success' && (
        <div
          role="status"
          className="flex items-center gap-2 border border-[var(--vi-accent)] bg-[var(--vi-surface-low)] p-3.5 font-mono text-xs text-[var(--vi-accent)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{responseMessage}</span>
        </div>
      )}

      {status === 'error' && responseMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 border border-[var(--vi-error)] bg-[var(--vi-surface-low)] p-3.5 font-mono text-xs text-[var(--vi-error)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{responseMessage}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--vi-outline-variant)] pt-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--vi-ink-variant)]">
          DIRECT ENCRYPTED DISPATCH
        </span>

        <BrutalistButton
          type="submit"
          variant={backendEnabled ? 'primary' : 'secondary'}
          disabled={!backendEnabled || status === 'submitting'}
          aria-disabled={!backendEnabled || status === 'submitting'}
          className={!backendEnabled ? 'cursor-not-allowed opacity-70' : undefined}
        >
          {!backendEnabled ? (
            <>
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Submissions Unavailable</span>
            </>
          ) : status === 'submitting' ? (
            <>
              <Loader2
                className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              <span>Transmitting...</span>
            </>
          ) : (
            <span>Transmit Inquiry →</span>
          )}
        </BrutalistButton>
      </div>
    </form>
  );
}
