import {
  AtSign,
  BookOpen,
  Code2,
  FileText,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Send,
  Terminal,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import type { SocialPlatformId } from '@/lib/socialPlatforms';

interface SocialPlatformIconProps {
  platform: SocialPlatformId;
  className?: string;
}

export function SocialPlatformIcon({
  platform,
  className,
}: SocialPlatformIconProps) {
  const cls = cn('h-4 w-4 shrink-0', className);

  switch (platform) {
    case 'github':
      return <Github className={cls} aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin className={cls} aria-hidden="true" />;
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
          <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'google-scholar':
      return <GraduationCap className={cls} aria-hidden="true" />;
    case 'huggingface':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" />
          <path d="M8.5 14.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2" />
        </svg>
      );
    case 'kaggle':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <line x1="6" y1="3" x2="6" y2="21" />
          <polyline points="17 8 9 14 17 21" />
        </svg>
      );
    case 'orcid':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <line x1="8.5" y1="10" x2="8.5" y2="16" />
          <circle cx="8.5" cy="7.5" r="0.7" fill="currentColor" />
          <path d="M12 10h2.2a3 3 0 0 1 0 6H12v-6z" />
        </svg>
      );
    case 'arxiv':
      return <FileText className={cls} aria-hidden="true" />;
    case 'medium':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'substack':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true">
          <path d="M4 4h16v2.5H4V4zm0 4.5h16V11H4V8.5zM4 13h16v8l-8-4.5L4 21v-8z" />
        </svg>
      );
    case 'devto':
      return <Code2 className={cls} aria-hidden="true" />;
    case 'stackoverflow':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M4 15v5h16v-5" />
          <line x1="7" y1="17" x2="17" y2="17" />
          <line x1="7.5" y1="13.5" x2="17" y2="15" />
          <line x1="8.5" y1="10" x2="17.5" y2="13" />
          <line x1="10.5" y1="6.5" x2="18.5" y2="11" />
        </svg>
      );
    case 'leetcode':
      return <Terminal className={cls} aria-hidden="true" />;
    case 'codeforces':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true">
          <rect x="3" y="9" width="4" height="11" rx="1" />
          <rect x="10" y="4" width="4" height="16" rx="1" />
          <rect x="17" y="12" width="4" height="8" rx="1" />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M9 17c-2.5 0-4.5-1-5-2.5-.5-2 0-6.5 2-9 1.5-.8 3-1 4-1l.5 1.2c1-.2 2-.2 3 0L14 4.5c1 0 2.5.2 4 1 2 2.5 2.5 7 2 9-.5 1.5-2.5 2.5-5 2.5l-1-1.5c-1.3.3-2.7.3-4 0L9 17z" />
          <circle cx="9.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'telegram':
      return <Send className={cls} aria-hidden="true" />;
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case 'reddit':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <circle cx="12" cy="14" r="7" />
          <path d="M12 7l2-3.5 3.5.8" />
          <circle cx="18.5" cy="4.5" r="1" />
          <circle cx="9.5" cy="13" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="13" r="1" fill="currentColor" stroke="none" />
          <path d="M9.5 16.5c1.5 1 3.5 1 5 0" />
        </svg>
      );
    case 'threads':
      return <AtSign className={cls} aria-hidden="true" />;
    case 'bluesky':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M12 11c-2.5-4.5-6.5-6.5-8-5.5s-1 5 1 8.5c1.5 2.5 4.5 2 7 1 2.5 1 5.5 1.5 7-1 2-3.5 2.5-7.5 1-8.5s-5.5 1-8 5.5z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case 'dribbble':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32" />
        </svg>
      );
    case 'behance':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M3 7h5a2.5 2.5 0 0 1 0 5H3V7z" />
          <path d="M3 12h5.5a2.5 2.5 0 0 1 0 5H3v-5z" />
          <path d="M14 14h6a3 3 0 1 0-1.2 2.4" />
          <line x1="15" y1="8" x2="19" y2="8" />
        </svg>
      );
    case 'website':
    default:
      return <Globe className={cls} aria-hidden="true" />;
  }
}
