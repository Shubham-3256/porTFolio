import { Briefcase, GraduationCap } from 'lucide-react';
import type { EducationEntry, ExperienceEntry } from '@/types/portfolio';
import { JourneyEntry } from './JourneyEntry';

interface JourneyTimelineProps {
  title: string;
  eyebrow: string;
  track: 'education' | 'experience';
  education?: readonly EducationEntry[];
  experience?: readonly ExperienceEntry[];
}

export function JourneyTimeline({
  title,
  eyebrow,
  track,
  education = [],
  experience = [],
}: JourneyTimelineProps) {
  if (track === 'education') {
    if (education.length === 0) return null;

    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="h-4 w-4 text-signal" aria-hidden="true" />
            <h3 className="font-headline text-base font-semibold text-text-primary">
              {title}
            </h3>
          </div>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
            {eyebrow}
          </span>
        </div>

        <div className="relative ml-2 border-l border-border">
          <div className="flex flex-col gap-5">
            {education.map((edu, index) => (
              <JourneyEntry
                key={edu.id}
                entry={{ kind: 'education', data: edu }}
                index={index}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (experience.length === 0) return null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2.5">
          <Briefcase className="h-4 w-4 text-accent" aria-hidden="true" />
          <h3 className="font-headline text-base font-semibold text-text-primary">
            {title}
          </h3>
        </div>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
          {eyebrow}
        </span>
      </div>

      <div className="relative ml-2 border-l border-border">
        <div className="flex flex-col gap-5">
          {experience.map((exp, index) => (
            <JourneyEntry
              key={exp.id}
              entry={{ kind: 'experience', data: exp }}
              index={index}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
