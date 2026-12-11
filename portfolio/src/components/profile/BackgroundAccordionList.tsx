'use client';

import { useState } from 'react';
import {
  Award,
  Briefcase,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  Trophy,
} from 'lucide-react';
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
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function AccordionItemRow({
  id,
  duration,
  title,
  isOpen,
  onToggle,
  children,
}: AccordionItemRowProps) {
  return (
    <div className="border-b border-border/60 last:border-b-0">
      <button
        id={`bg-btn-${id}`}
        type="button"
        aria-expanded={isOpen}
        aria-controls={`bg-panel-${id}`}
        onClick={onToggle}
        className="group flex w-full items-center justify-between gap-4 py-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <div className="min-w-0 flex-1">
          {duration && (
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-muted">
              {duration}
            </p>
          )}
          <p className="mt-0.5 font-headline text-base font-semibold tracking-tight text-text-primary transition-colors group-hover:text-signal">
            {title}
          </p>
        </div>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'h-4 w-4 shrink-0 text-text-muted transition-transform duration-200 motion-reduce:transition-none',
            isOpen ? 'rotate-180 text-signal' : 'group-hover:text-text-primary',
          )}
        />
      </button>

      {isOpen && (
        <div
          id={`bg-panel-${id}`}
          role="region"
          aria-labelledby={`bg-btn-${id}`}
          className="pb-4 pt-1 text-sm text-text-secondary"
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function BackgroundAccordionList({
  education,
  experience,
  certifications,
  achievements,
}: BackgroundAccordionListProps) {
  const [openKey, setOpenKey] = useState<string | null>(null);

  const toggle = (key: string) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  return (
    <div
      data-background-scroll
      className="mt-5 min-w-0 flex flex-col gap-6 [overflow-wrap:anywhere] lg:max-h-[388px] lg:overflow-y-auto lg:pr-2"
    >
      {education.length > 0 && (
        <section aria-label="Education">
          <div className="mb-1.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Education</span>
          </div>

          <div>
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
                  isOpen={openKey === key}
                  onToggle={() => toggle(key)}
                >
                  <div className="flex flex-col gap-2 pl-0.5">
                    {edu.institution && (
                      <p className="font-body text-sm font-medium text-text-primary">
                        {edu.institution}
                      </p>
                    )}
                    {edu.performance && (
                      <p className="font-mono text-xs text-signal">
                        {edu.performance}
                      </p>
                    )}
                    {edu.description && (
                      <p className="font-body text-xs leading-relaxed text-text-secondary sm:text-sm">
                        {edu.description}
                      </p>
                    )}
                    {edu.coursework.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {edu.coursework.map((cw) => (
                          <span
                            key={cw}
                            className="rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[10px] text-text-muted"
                          >
                            {cw}
                          </span>
                        ))}
                      </div>
                    )}
                    {edu.achievements.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4 font-body text-xs text-text-secondary">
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

      {experience.length > 0 && (
        <section aria-label="Experience">
          <div className="mb-1.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Experience</span>
          </div>

          <div>
            {experience.map((exp) => {
              const key = `exp-${exp.id}`;
              const duration = formatPeriodLabel({
                period: exp.period,
                startDate: exp.startDate,
                endDate: exp.endDate,
                isCurrent: exp.isCurrent,
              });
              return (
                <AccordionItemRow
                  key={key}
                  id={key}
                  duration={duration}
                  title={exp.role}
                  isOpen={openKey === key}
                  onToggle={() => toggle(key)}
                >
                  <div className="flex flex-col gap-2 pl-0.5">
                    {exp.organization && (
                      <p className="font-body text-sm font-medium text-text-primary">
                        {[exp.organization, exp.location].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    {exp.summary && (
                      <p className="font-body text-xs leading-relaxed text-text-secondary sm:text-sm">
                        {exp.summary}
                      </p>
                    )}
                    {exp.responsibilities.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4 font-body text-xs text-text-secondary">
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
                            className="rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[10px] text-text-muted"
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

      {certifications.length > 0 && (
        <section aria-label="Certifications">
          <div className="mb-1.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Certifications</span>
          </div>

          <div>
            {certifications.map((cert) => {
              const key = `cert-${cert.id ?? cert.title}`;
              const safeUrl = resolvePublicSupportingAssetUrl(cert.credentialUrl);
              return (
                <AccordionItemRow
                  key={key}
                  id={key}
                  duration={cert.date ?? ''}
                  title={cert.title}
                  isOpen={openKey === key}
                  onToggle={() => toggle(key)}
                >
                  <div className="flex flex-col gap-1.5 pl-0.5">
                    <p className="font-body text-sm font-medium text-text-primary">
                      {cert.issuer}
                    </p>
                    {cert.credentialId && (
                      <p className="font-mono text-[11px] text-text-muted">
                        Credential ID: {cert.credentialId}
                      </p>
                    )}
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-fit items-center gap-1.5 font-mono text-xs text-signal hover:underline"
                      >
                        <span>Verify Credential</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </AccordionItemRow>
              );
            })}
          </div>
        </section>
      )}

      {achievements.length > 0 && (
        <section aria-label="Achievements">
          <div className="mb-1.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Achievements</span>
          </div>

          <div>
            {achievements.map((ach) => {
              const key = `ach-${ach.id ?? ach.title}`;
              const referenceUrl = resolvePublicSupportingAssetUrl(ach.linkUrl);
              const documentUrl = resolvePublicSupportingAssetUrl(ach.supportingDocUrl);
              const links = [
                { url: referenceUrl, label: 'Supporting Link' },
                { url: documentUrl !== referenceUrl ? documentUrl : '', label: referenceUrl ? 'Supporting Document' : 'Supporting Link' },
              ].filter(({ url }) => url);
              return (
                <AccordionItemRow
                  key={key}
                  id={key}
                  duration={ach.date ?? ''}
                  title={ach.title}
                  isOpen={openKey === key}
                  onToggle={() => toggle(key)}
                >
                  <div className="flex flex-col gap-1.5 pl-0.5">
                    {ach.description && (
                      <p className="font-body text-xs leading-relaxed text-text-secondary sm:text-sm">
                        {ach.description}
                      </p>
                    )}
                    {links.map(({ url, label }) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-fit items-center gap-1.5 font-mono text-xs text-signal hover:underline"
                      >
                        <span>{label}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </AccordionItemRow>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
