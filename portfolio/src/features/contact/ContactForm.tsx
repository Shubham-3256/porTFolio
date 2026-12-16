'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  Lock,
  Send,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { PROFILE_CONTENT } from '@/content/profile';
import {
  CONTACT_BACKEND_CONFIG,
  isValidEmail,
  validateContactInput,
  type ContactSubmissionPayload,
  type ContactValidationErrors,
} from '@/lib/validation/contact';
import { cn } from '@/lib/cn';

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

  const getFieldBorderClass = (field: ContactField): string =>
    getFieldError(field)
      ? 'border-error'
      : 'border-border hover:border-border-strong focus:border-accent';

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

  const renderError = (
    field: ContactField,
    errors: ContactValidationErrors,
  ) => {
    const message =
      submittedAttempt || touched[field] ? errors[field] : undefined;
    if (!message) return null;
    return (
      <p
        id={`contact-${field}-error`}
        role="alert"
        className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] text-error"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </p>
    );
  };

  const inputBaseClass =
    'w-full rounded-sm border bg-bg px-3.5 py-2.5 font-body text-sm text-text-primary placeholder:text-text-muted transition-[border-color,background-color] duration-[180ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Professional inquiry form"
      className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div className="flex flex-col gap-0.5">
          <h3 className="font-headline text-lg font-semibold tracking-tight text-text-primary">
            Direct Inquiry
          </h3>
          <p className="font-mono text-[11px] text-text-muted">
            Structured project, research, and engineering correspondence
          </p>
        </div>

        {!backendEnabled && (
          <span className="inline-flex items-center gap-1.5 rounded-sm border border-border-strong bg-surface-elevated px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-text-secondary">
            <Lock className="h-3 w-3 text-signal" aria-hidden="true" />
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
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-text-secondary"
          >
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={values.name}
            onChange={(e) => handleFieldChange('name', e.target.value)}
            onBlur={() => handleBlur('name')}
            aria-invalid={Boolean(getFieldError('name'))}
            aria-describedby={
              getFieldError('name') ? 'contact-name-error' : undefined
            }
            placeholder="Your full name"
            className={cn(inputBaseClass, getFieldBorderClass('name'))}
          />
          {renderError('name', validation.errors)}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-text-secondary"
          >
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            aria-invalid={Boolean(getFieldError('email'))}
            aria-describedby={
              getFieldError('email') ? 'contact-email-error' : undefined
            }
            placeholder="you@organization.com"
            className={cn(inputBaseClass, getFieldBorderClass('email'))}
          />
          {renderError('email', validation.errors)}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-text-secondary"
        >
          Subject
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          value={values.subject ?? ''}
          onChange={(e) => handleFieldChange('subject', e.target.value)}
          onBlur={() => handleBlur('subject')}
          aria-invalid={Boolean(getFieldError('subject'))}
          aria-describedby={
            getFieldError('subject') ? 'contact-subject-error' : undefined
          }
          placeholder="ML architecture consulting, research inquiry, or engineering role"
          className={cn(inputBaseClass, getFieldBorderClass('subject'))}
        />
        {renderError('subject', validation.errors)}
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-text-secondary"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          value={values.message}
          onChange={(e) => handleFieldChange('message', e.target.value)}
          onBlur={() => handleBlur('message')}
          aria-invalid={Boolean(getFieldError('message'))}
          aria-describedby={
            getFieldError('message') ? 'contact-message-error' : undefined
          }
          placeholder="Outline the problem domain, timeline, or collaboration context..."
          className={cn(
            inputBaseClass,
            'resize-y',
            getFieldBorderClass('message'),
          )}
        />
        {renderError('message', validation.errors)}
      </div>

      {!backendEnabled && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-sm border border-border-strong bg-surface-elevated p-3.5 text-xs text-text-secondary"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
          <div className="flex flex-col gap-1 leading-relaxed">
            <p>
              Direct form submissions are currently offline. You may reach out
              via any listed contact channels.
            </p>
            {fallbackEmail && (
              <p className="font-mono text-[11px] text-text-primary">
                Direct email:{' '}
                <a
                  href={`mailto:${fallbackEmail}`}
                  className="text-accent underline underline-offset-4"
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
          className="flex items-center gap-2 rounded-sm border border-signal bg-surface-elevated p-3.5 font-mono text-xs text-signal"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{responseMessage}</span>
        </div>
      )}

      {status === 'error' && responseMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-sm border border-error bg-surface-elevated p-3.5 font-mono text-xs text-error"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{responseMessage}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="font-mono text-[11px] text-text-muted">
          Validated form · No third-party tracking
        </span>

        <Button
          type="submit"
          variant={backendEnabled ? 'primary' : 'secondary'}
          size="md"
          disabled={!backendEnabled || status === 'submitting'}
          aria-disabled={!backendEnabled || status === 'submitting'}
          className={
            !backendEnabled ? 'cursor-not-allowed opacity-70' : undefined
          }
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
              <span>Sending Inquiry...</span>
            </>
          ) : (
            <>
              <Send
                className="h-3.5 w-3.5 transition-transform duration-[180ms] group-hover/btn:translate-x-[2px] motion-reduce:transition-none"
                aria-hidden="true"
              />
              <span>Send Inquiry</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
