'use client';

import { useState, type FormEvent } from 'react';
import { Eye, Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import type {
  AdminProfilePrivate,
  MediaAssetRecord,
  ProfileContent,
} from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  AdminField,
  AdminStatusBanner,
  StringListInput,
} from './ui';

interface EditableSocialLink {
  label: string;
  url: string;
  platform: string;
}

export function ProfileEditorForm({
  initialProfile,
  initialPrivate,
  mediaImages,
}: {
  initialProfile: ProfileContent;
  initialPrivate: AdminProfilePrivate;
  mediaImages: readonly MediaAssetRecord[];
}) {
  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [displayName, setDisplayName] = useState(initialProfile.displayName);
  const [title, setTitle] = useState(initialProfile.title);
  const [heroHeadline, setHeroHeadline] = useState<string[]>([
    ...(initialProfile.heroHeadline ?? ['Engineering', 'Intelligence', 'from Data.']),
  ]);
  const [heroDescription, setHeroDescription] = useState(
    initialProfile.heroDescription ?? '',
  );
  const [bio, setBio] = useState(initialProfile.bio);
  const [extendedBio, setExtendedBio] = useState(initialProfile.extendedBio);
  const [researchFocus, setResearchFocus] = useState(initialProfile.researchFocus);
  const [qualification, setQualification] = useState(initialProfile.qualification);
  const [cgpa, setCgpa] = useState(initialProfile.cgpa);
  const [interests, setInterests] = useState<string[]>([
    ...initialProfile.interests,
  ]);
  const [portraitUrl, setPortraitUrl] = useState(initialProfile.portraitUrl);
  const [location, setLocation] = useState(initialProfile.location);
  const [email, setEmail] = useState(initialProfile.email);
  const [githubUsername, setGithubUsername] = useState(
    initialProfile.githubUsername,
  );
  const [githubProfileUrl, setGithubProfileUrl] = useState(
    initialProfile.githubProfileUrl,
  );
  const [linkedinUrl, setLinkedinUrl] = useState(initialProfile.linkedinUrl);
  const [availabilityStatus, setAvailabilityStatus] = useState(
    initialProfile.availabilityStatus,
  );
  const [contactHeadline, setContactHeadline] = useState(
    initialProfile.contactHeadline,
  );
  const [contactSubtext, setContactSubtext] = useState(
    initialProfile.contactSubtext,
  );
  const [socialLinks, setSocialLinks] = useState<EditableSocialLink[]>(
    initialProfile.socialLinks.map((s) => ({
      label: s.label,
      url: s.url,
      platform: s.platform ?? 'website',
    })),
  );
  const [privateNotes, setPrivateNotes] = useState(initialPrivate.privateNotes);
  const [notificationEmail, setNotificationEmail] = useState(
    initialPrivate.notificationEmail,
  );

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusKind, setStatusKind] = useState<'success' | 'error' | 'info'>(
    'info',
  );
  const [statusMessage, setStatusMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showPreview, setShowPreview] = useState(false);

  const markDirty = () => {
    if (!dirty) setDirty(true);
    if (statusMessage) setStatusMessage('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage('');
    setFieldErrors({});

    try {
      const response = await fetch('/api/admin/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          displayName,
          title,
          heroHeadline,
          heroDescription,
          bio,
          extendedBio,
          researchFocus,
          qualification,
          cgpa,
          interests,
          portraitUrl,
          location,
          email,
          githubUsername,
          githubProfileUrl,
          linkedinUrl,
          availabilityStatus,
          contactHeadline,
          contactSubtext,
          socialLinks: socialLinks.map((s, idx) => ({
            ...s,
            displayOrder: idx,
            published: true,
          })),
          privateNotes,
          notificationEmail,
        }),
      });

      const body = (await response.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok) {
        setFieldErrors(body.fieldErrors ?? {});
        throw new Error(body.error || 'Failed updating profile.');
      }

      setDirty(false);
      setStatusKind('success');
      setStatusMessage(
        'Profile saved and public portfolio routes revalidated.',
      );
    } catch (err) {
      setStatusKind('error');
      setStatusMessage(
        err instanceof Error ? err.message : 'Unable to save profile.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-surface p-4">
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[11px] uppercase ${
              dirty
                ? 'border-accent bg-surface-elevated text-accent'
                : 'border-border bg-bg text-text-muted'
            }`}
          >
            {dirty ? 'Unsaved changes' : 'All changes saved'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowPreview((v) => !v)}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showPreview ? 'Hide Preview' : 'Public Preview'}</span>
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </Button>
        </div>
      </div>

      {statusMessage && (
        <AdminStatusBanner kind={statusKind} message={statusMessage} />
      )}

      {showPreview && (
        <div className="rounded-sm border border-border-strong bg-surface p-6">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-signal">
            Public About &amp; Contact Preview
          </span>
          <h2 className="mt-2 font-headline text-xl font-semibold text-text-primary">
            {fullName || displayName} — {title}
          </h2>
          <p className="mt-2 font-body text-sm text-text-secondary">{bio}</p>
          <div className="mt-3 flex flex-wrap gap-3 font-mono text-xs text-text-muted">
            {location && <span>Location: {location}</span>}
            {email && <span>Email: {email}</span>}
            {githubUsername && <span>GitHub: @{githubUsername}</span>}
          </div>
        </div>
      )}

      {/* Identity & Headlines */}
      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          Public Identity &amp; Intro
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField
            label="Full Name"
            htmlFor="prof-fullname"
            hint="Leave empty if preferring brand display name only"
            error={fieldErrors.fullName}
          >
            <input
              id="prof-fullname"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Display Name / Brand"
            htmlFor="prof-displayname"
            error={fieldErrors.displayName}
          >
            <input
              id="prof-displayname"
              type="text"
              required
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Professional Title"
            htmlFor="prof-title"
            error={fieldErrors.title}
            className="md:col-span-2"
          >
            <input
              id="prof-title"
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
        </div>

        <StringListInput
          label="Hero Headline Lines"
          values={heroHeadline}
          onChange={(next) => {
            setHeroHeadline(next);
            markDirty();
          }}
          placeholder="Add headline line..."
          hint="Each line renders sequentially in the Hero H1."
        />

        <AdminField
          label="Hero Description"
          htmlFor="prof-hero-desc"
          error={fieldErrors.heroDescription}
        >
          <textarea
            id="prof-hero-desc"
            rows={2}
            value={heroDescription}
            onChange={(e) => {
              setHeroDescription(e.target.value);
              markDirty();
            }}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>

        <AdminField
          label="Primary Biography"
          htmlFor="prof-bio"
          error={fieldErrors.bio}
        >
          <textarea
            id="prof-bio"
            rows={3}
            required
            value={bio}
            onChange={(e) => {
              setBio(e.target.value);
              markDirty();
            }}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>

        <AdminField
          label="Extended Engineering Philosophy"
          htmlFor="prof-extbio"
          error={fieldErrors.extendedBio}
        >
          <textarea
            id="prof-extbio"
            rows={3}
            value={extendedBio}
            onChange={(e) => {
              setExtendedBio(e.target.value);
              markDirty();
            }}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>
      </section>

      {/* Academic, Interests & Portrait */}
      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          Academic Summary, Interests &amp; Portrait
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField
            label="Headline Qualification"
            htmlFor="prof-qual"
            error={fieldErrors.qualification}
          >
            <input
              id="prof-qual"
              type="text"
              value={qualification}
              onChange={(e) => {
                setQualification(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="CGPA / Academic Metric"
            htmlFor="prof-cgpa"
            error={fieldErrors.cgpa}
          >
            <input
              id="prof-cgpa"
              type="text"
              value={cgpa}
              onChange={(e) => {
                setCgpa(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
        </div>

        <AdminField
          label="Research Interest Summary"
          htmlFor="prof-resfocus"
          error={fieldErrors.researchFocus}
        >
          <textarea
            id="prof-resfocus"
            rows={2}
            value={researchFocus}
            onChange={(e) => {
              setResearchFocus(e.target.value);
              markDirty();
            }}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>

        <StringListInput
          label="Professional Interests"
          values={interests}
          onChange={(next) => {
            setInterests(next);
            markDirty();
          }}
          placeholder="Add focus area (e.g. Deep Learning)..."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField
            label="Portrait URL"
            htmlFor="prof-portrait"
            error={fieldErrors.portraitUrl}
            hint="Select from Media Library or enter an HTTPS image URL"
          >
            <input
              id="prof-portrait"
              type="text"
              value={portraitUrl}
              onChange={(e) => {
                setPortraitUrl(e.target.value);
                markDirty();
              }}
              placeholder="https://..."
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          {mediaImages.length > 0 && (
            <AdminField
              label="Pick Portrait from Uploaded Images"
              htmlFor="prof-portrait-select"
            >
              <select
                id="prof-portrait-select"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    setPortraitUrl(e.target.value);
                    markDirty();
                  }
                }}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="">Choose uploaded image...</option>
                {mediaImages.map((img) => (
                  <option key={img.id} value={img.publicUrl}>
                    {img.fileName} ({img.category})
                  </option>
                ))}
              </select>
            </AdminField>
          )}
        </div>
      </section>

      {/* Contact Channels & Links */}
      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          Public Contact &amp; Developer Profiles
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField
            label="General Location (City / Country)"
            htmlFor="prof-location"
            hint="Never enter a street address"
            error={fieldErrors.location}
          >
            <input
              id="prof-location"
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Public Professional Email"
            htmlFor="prof-email"
            error={fieldErrors.email}
          >
            <input
              id="prof-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="GitHub Username"
            htmlFor="prof-gh-user"
            error={fieldErrors.githubUsername}
          >
            <input
              id="prof-gh-user"
              type="text"
              value={githubUsername}
              onChange={(e) => {
                setGithubUsername(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="GitHub Profile URL"
            htmlFor="prof-gh-url"
            error={fieldErrors.githubProfileUrl}
          >
            <input
              id="prof-gh-url"
              type="url"
              value={githubProfileUrl}
              onChange={(e) => {
                setGithubProfileUrl(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="LinkedIn URL"
            htmlFor="prof-linkedin"
            error={fieldErrors.linkedinUrl}
          >
            <input
              id="prof-linkedin"
              type="url"
              value={linkedinUrl}
              onChange={(e) => {
                setLinkedinUrl(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Availability Status"
            htmlFor="prof-avail"
            error={fieldErrors.availabilityStatus}
          >
            <input
              id="prof-avail"
              type="text"
              value={availabilityStatus}
              onChange={(e) => {
                setAvailabilityStatus(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Contact Section Headline"
            htmlFor="prof-contact-head"
            error={fieldErrors.contactHeadline}
          >
            <input
              id="prof-contact-head"
              type="text"
              value={contactHeadline}
              onChange={(e) => {
                setContactHeadline(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Contact Section Description"
            htmlFor="prof-contact-sub"
            error={fieldErrors.contactSubtext}
          >
            <input
              id="prof-contact-sub"
              type="text"
              value={contactSubtext}
              onChange={(e) => {
                setContactSubtext(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
        </div>

        {/* Additional Social Links */}
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Additional Social / Scholar Links
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setSocialLinks((prev) => [
                  ...prev,
                  { label: '', url: '', platform: 'website' },
                ]);
                markDirty();
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Social Link</span>
            </Button>
          </div>

          {socialLinks.map((link, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-sm border border-border bg-bg p-3 sm:grid-cols-12"
            >
              <input
                type="text"
                placeholder="Label (e.g. Google Scholar)"
                value={link.label}
                onChange={(e) => {
                  const next = [...socialLinks];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setSocialLinks(next);
                  markDirty();
                }}
                className={`${ADMIN_INPUT_CLASS} sm:col-span-4`}
              />
              <input
                type="url"
                placeholder="https://..."
                value={link.url}
                onChange={(e) => {
                  const next = [...socialLinks];
                  next[idx] = { ...next[idx], url: e.target.value };
                  setSocialLinks(next);
                  markDirty();
                }}
                className={`${ADMIN_INPUT_CLASS} sm:col-span-7`}
              />
              <button
                type="button"
                aria-label="Remove social link"
                onClick={() => {
                  setSocialLinks((prev) => prev.filter((_, i) => i !== idx));
                  markDirty();
                }}
                className="inline-flex h-10 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent sm:col-span-1"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Strictly Private Owner Notes */}
      <section className="flex flex-col gap-4 rounded-sm border border-border bg-surface p-6">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-signal">
            Private Owner Metadata (Never Publicly Exposed)
          </span>
          <h2 className="font-headline text-base font-semibold text-text-primary">
            Internal Profile Notes
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField
            label="Private Notification Email"
            htmlFor="prof-notif-email"
            error={fieldErrors.notificationEmail}
          >
            <input
              id="prof-notif-email"
              type="email"
              value={notificationEmail}
              onChange={(e) => {
                setNotificationEmail(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
          <AdminField
            label="Private Owner Notes"
            htmlFor="prof-private-notes"
            error={fieldErrors.privateNotes}
          >
            <input
              id="prof-private-notes"
              type="text"
              value={privateNotes}
              onChange={(e) => {
                setPrivateNotes(e.target.value);
                markDirty();
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
        </div>
      </section>
    </form>
  );
}
