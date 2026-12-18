import { cn } from '@/lib/cn';
import { SITE_NAME } from '@/config/site.config';

export type BrandMarkVariant = 'primary' | 'light' | 'dark';

interface BrandMarkProps {
  variant?: BrandMarkVariant;
  size?: number;
  className?: string;
  decorative?: boolean;
}

const VARIANT_COLORS: Record<BrandMarkVariant, { bg: string; fg: string }> = {
  primary: { bg: '#0009F2', fg: '#FFFFFF' },
  light: { bg: '#EEECE9', fg: '#000000' },
  dark: { bg: '#111111', fg: '#EEECE9' },
};

/**
 * Geometric `./` brand mark (64x64 viewBox, 0px radius, 6-unit baseline gap).
 */
export function BrandMark({
  variant = 'primary',
  size = 24,
  className,
  decorative = false,
}: BrandMarkProps) {
  const { bg, fg } = VARIANT_COLORS[variant];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : SITE_NAME}
      aria-hidden={decorative || undefined}
      className={cn('shrink-0 rounded-none', className)}
    >
      <rect width="64" height="64" fill={bg} />
      <rect x="9" y="41" width="11" height="11" fill={fg} />
      <path d="M43 12H54L37 52H26Z" fill={fg} />
    </svg>
  );
}
