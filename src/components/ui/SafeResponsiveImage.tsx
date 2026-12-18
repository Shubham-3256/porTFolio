'use client';

import Image from 'next/image';
import type { ImgHTMLAttributes } from 'react';

interface SafeResponsiveImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'width' | 'height'> {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
}

function canUseNextOptimizer(src: string): boolean {
  if (src.startsWith('/') && !src.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(src);
    if (parsed.protocol !== 'https:') return false;
    return (
      parsed.hostname === 'avatars.githubusercontent.com' ||
      parsed.hostname.endsWith('.supabase.co')
    );
  } catch {
    return false;
  }
}

export function SafeResponsiveImage({
  src,
  alt,
  width = 1920,
  height = 1080,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 800px',
  priority = false,
  className,
  loading = 'lazy',
  ...rest
}: SafeResponsiveImageProps) {
  if (canUseNextOptimizer(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        priority={priority}
        loading={priority ? undefined : loading}
        className={className}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? undefined : loading}
      className={className}
      {...rest}
    />
  );
}
