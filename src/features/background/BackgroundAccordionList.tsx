'use client';

import { useState, type ReactNode } from 'react';
import { BrutalistAccordionPanel } from '@/components/motion';
import { DirectionalLink } from '@/components/ui/brutalist';
import { cn } from '@/lib/cn';
import {
  formatPeriodLabel,
  resolvePublicSupportingAssetUrl,
} from '@/lib/identityAndJourney';
import type {
  AchievementEntry,
  CertificationEntry,
  EducationEntry,
  ExperienceEntry,
} from '@/types/portfolio';

interface BackgroundAccordionListProps {
  education: readonly EducationEntry[];
  experience: readonly ExperienceEntry[];
  certifications: readonly CertificationEntry[];
  achievements: readonly AchievementEntry[];
}

interface AccordionItemRowProps {
  id: string;
  duration: string;
  title: string;
  subtitle?: string;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}

function AccordionItemRow({
  id,
  duration,
  title,
  subtitle,
  isOpen,
  onToggle,
  children,
}: AccordionItemRowProps) {
  return (
    <div className="py-3.5 sm:py-4">
      <button
        id={`bg-btn-${id}`}
        type="button"
        aria-expanded={isOpen}
        aria-controls={`bg-panel-${id}`}
        onClick={onToggle}
        className="group grid w-full grid-cols-12 items-baseline gap-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,#0009F2)] sm:gap-4"
      >
        <span
          className={cn(
            'col-span-10 font-mono text-[11px] uppercase tracking-[0.05em] tabular-nums sm:col-span-3 sm:text-xs',
            isOpen
              ? 'text-[var(--vi-accent,#0009F2)]'
              : 'text-[var(--vi-ink-variant,#4A4644)]',
          )}
        >
          {duration || '—'}
        </span>

        <span className="col-span-2 text-right font-mono text-xs text-[var(--vi-ink,#000000)] sm:order-4 sm:col-span-1">
          {isOpen ? '[−]' : '[+]'}
        </span>

        <span className="col-span-12 font-display text-base font-medium tracking-[-0.01em] text-[var(--vi-ink,#000000)] transition-colors duration-[120ms] group-hover:text-[var(--vi-accent,#0009F2)] sm:col-span-5 sm:text-lg">
          {title}
        </span>

        {subtitle && (
          <span className="col-span-12 font-body text-xs text-[var(--vi-ink-variant,#4A4644)] sm:col-span-3">
            {subtitle}
          </span>
        )}
      </button>

      <BrutalistAccordionPanel isOpen={isOpen}>
        <div
          id={`bg-panel-${id}`}
          role="region"
          aria-labelledby={`bg-btn-${id}`}
          className="grid grid-cols-12 gap-4 pt-3"
        >
          <div className="col-span-12 text-sm text-[var(--vi-ink-variant,#4A4644)] sm:col-span-9 sm:col-start-4">
            {children}
          </div>
        </div>
      </BrutalistAccordionPanel>
    </div>
  );
}

export function BackgroundAccordionList({
  education,
  experience,
  certifications,
  achievements,
}: BackgroundAccordionListProps) {
  const [openKey, setOpenKey] = useState<string | null>(() => {
    if (experience.length > 0) return `exp-${experience[0].id}`;
    if (education.length > 0) return `edu-${education[0].id}`;
    return null;
  });

  const toggle = (key: string) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  return (
    <div className="flex min-w-0 flex-col gap-10 [overflow-wrap:anywhere]">
      {experience.length > 0 && (
        <section aria-label="Experience">
          <div className="flex items-center justify-between border-b border-[var(--vi-ink,#000000)] pb-2">
            <h3 className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--vi-ink,#000000)]">
              Experience
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--vi-ink-variant,#4A4644)]">
              CHRONOLOGICAL RECORD
            </span>
          </div>

          <div className="divide-y divide-[var(--vi-outline-variant,#BEB9BC)]">
            {experience.map((exp) => {
              const key = `exp-${exp.id}`;
              const duration = formatPeriodLabel({
                period: exp.period,
                startDate: exp.startDate,
                endDate: exp.endDate,
                isCurrent: exp.isCurrent,
              });
              const subtitle = [exp.organization, exp.location]
                .filter(Boolean)
                .join(' · ');
              return (
                <AccordionItemRow
                  key={key}
                  id={key}
                  duration={duration}
                  title={exp.role}
                  subtitle={subtitle}
                  isOpen={openKey === key}
                  onToggle={() => toggle(key)}
                >
                  <div className="flex flex-col gap-2.5">
                    {exp.summary && (
                      <p className="font-body text-[15px] leading-relaxed text-[var(--vi-ink-variant,#4A4644)]">
                        {exp.summary}
                      </p>
                    )}
                    {exp.responsibilities.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4 font-body text-xs leading-relaxed text-[var(--vi-ink-variant,#4A4644)] sm:text-sm">
                        {exp.responsibilities.map((resp) => (
                          <li key={resp}>{resp}</li>
                        ))}
                      </ul>
                    )}
                    {(exp.technologies ?? []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {exp.technologies?.map((tech) => (
                          <span
                            key={tech}
                            className="border border-[var(--vi-outline-variant,#BEB9BC)] bg-[var(--vi-surface-low,#E6E3DF)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--vi-ink-variant,#4A4644)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </AccordionItemRow>
              );
            })}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section aria-label="Education">
          <div className="flex items-center justify-between border-b border-[var(--vi-ink,#000000)] pb-2">
            <h3 className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--vi-ink,#000000)]">
              Education
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--vi-ink-variant,#4A4644)]">
              ACADEMIC FOUNDATION
            </span>
          </div>

          <div className="divide-y divide-[var(--vi-outline-variant,#BEB9BC)]">
            {education.map((edu) => {
              const key = `edu-${edu.id}`;
              const duration = formatPeriodLabel({
                period: edu.period,
                startDate: edu.startDate,
                endDate: edu.endDate,
              });
              return (
                <AccordionItemRow
                  key={key}
                  id={key}
                  duration={duration}
                  title={edu.qualification}
                  subtitle={edu.institution}
                  isOpen={openKey === key}
                  onToggle={() => toggle(key)}
                >
                  <div className="flex flex-col gap-2">
                    {edu.performance && (
                      <p className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--vi-accent,#0009F2)] tabular-nums">
                        {edu.performance}
                      </p>
                    )}
                    {edu.description && (
                      <p className="font-body text-[15px] leading-relaxed text-[var(--vi-ink-variant,#4A4644)]">
                        {edu.description}
                      </p>
                    )}
                    {edu.coursework.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {edu.coursework.map((cw) => (
                          <span
                            key={cw}
                            className="border border-[var(--vi-outline-variant,#BEB9BC)] bg-[var(--vi-surface-low,#E6E3DF)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--vi-ink-variant,#4A4644)]"
                          >
                            {cw}
                          </span>
                        ))}
                      </div>
                    )}
                    {edu.achievements.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4 font-body text-xs text-[var(--vi-ink-variant,#4A4644)] sm:text-sm">
                        {edu.achievements.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </AccordionItemRow>
              );
            })}
          </div>
        </section>
      )}

      {(certifications.length > 0 || achievements.length > 0) && (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {certifications.length > 0 && (
            <section aria-label="Certifications">
              <div className="border-b border-[var(--vi-ink,#000000)] pb-2">
                <h3 className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--vi-ink,#000000)]">
                  Certifications
                </h3>
              </div>

              <div className="divide-y divide-[var(--vi-outline-variant,#BEB9BC)]">
                {certifications.map((cert) => {
                  const key = `cert-${cert.id ?? cert.title}`;
                  const safeUrl = resolvePublicSupportingAssetUrl(
                    cert.credentialUrl,
                  );
                  const hasVisibleDocument = Boolean(
                    cert.id && cert.documentStoragePath && cert.documentPublic,
                  );
                  const metaLine = [
                    cert.issuer?.trim(),
                    cert.credentialId?.trim()
                      ? `ID: ${cert.credentialId.trim()}`
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <div key={key} className="flex flex-col gap-1.5 py-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-body text-[15px] font-medium text-[var(--vi-ink,#000000)]">
                          {cert.title}
                        </span>
                        {cert.date && (
                          <span className="shrink-0 font-mono text-[11px] uppercase text-[var(--vi-ink-variant,#4A4644)] tabular-nums">
                            {cert.date}
                          </span>
                        )}
                      </div>
                      {metaLine && (
                        <p className="font-body text-xs text-[var(--vi-ink-variant,#4A4644)]">
                          {metaLine}
                        </p>
                      )}
                      {(hasVisibleDocument || safeUrl) && (
                        <div className="flex flex-wrap items-center gap-4 pt-0.5">
                          {hasVisibleDocument && (
                            <DirectionalLink
                              href={`/api/certificates/${encodeURIComponent(cert.id)}`}
                              external
                            >
                              View Certificate
                            </DirectionalLink>
                          )}
                          {safeUrl && (
                            <DirectionalLink href={safeUrl} external>
                              Verify Credential
                            </DirectionalLink>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {achievements.length > 0 && (
            <section aria-label="Achievements">
              <div className="border-b border-[var(--vi-ink,#000000)] pb-2">
                <h3 className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--vi-ink,#000000)]">
                  Achievements
                </h3>
              </div>

              <div className="divide-y divide-[var(--vi-outline-variant,#BEB9BC)]">
                {achievements.map((ach) => {
                  const key = `ach-${ach.id ?? ach.title}`;
                  const referenceUrl = resolvePublicSupportingAssetUrl(
                    ach.linkUrl,
                  );
                  const documentUrl = resolvePublicSupportingAssetUrl(
                    ach.supportingDocUrl,
                  );
                  const links = [
                    { url: referenceUrl, label: 'Supporting Link' },
                    {
                      url: documentUrl !== referenceUrl ? documentUrl : '',
                      label: referenceUrl
                        ? 'Supporting Document'
                        : 'Supporting Link',
                    },
                  ].filter(({ url }) => url);
                  return (
                    <div key={key} className="flex flex-col gap-1.5 py-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-body text-[15px] font-medium text-[var(--vi-ink,#000000)]">
                          {ach.title}
                        </span>
                        {ach.date && (
                          <span className="shrink-0 font-mono text-[11px] uppercase text-[var(--vi-accent,#0009F2)] tabular-nums">
                            {ach.date}
                          </span>
                        )}
                      </div>
                      {ach.description && (
                        <p className="font-body text-xs leading-relaxed text-[var(--vi-ink-variant,#4A4644)]">
                          {ach.description}
                        </p>
                      )}
                      {links.map(({ url, label }) => (
                        <DirectionalLink key={url} href={url} external>
                          {label}
                        </DirectionalLink>
                      ))}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
