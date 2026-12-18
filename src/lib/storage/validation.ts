import crypto from 'node:crypto';
import type { MediaCategory } from '@/types/portfolio';

export const MAX_IMAGE_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_CERTIFICATE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_PDF_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

export const ALLOWED_PDF_MIMES = new Set(['application/pdf']);

export const ALLOWED_MEDIA_CATEGORIES = new Set<MediaCategory>([
  'project-screenshot',
  'portrait',
  'architecture-diagram',
  'certificate',
  'research-pdf',
  'resume-pdf',
  'other',
]);

const EXTENSION_BY_MIME: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

const ALLOWED_EXTENSIONS_BY_MIME: Record<string, Set<string>> = {
  'image/png': new Set(['png']),
  'image/jpeg': new Set(['jpg', 'jpeg']),
  'image/webp': new Set(['webp']),
  'application/pdf': new Set(['pdf']),
};

export interface FileValidationResult {
  readonly valid: boolean;
  readonly error?: string;
  readonly normalizedExtension?: string;
}

export function hasMatchingMagicBytes(
  bytes: Uint8Array,
  mimeType: string,
): boolean {
  if (bytes.byteLength < 8) return false;

  switch (mimeType) {
    case 'image/png':
      return (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a
      );
    case 'image/jpeg':
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/webp':
      return (
        bytes.byteLength >= 12 &&
        bytes[0] === 0x52 && // R
        bytes[1] === 0x49 && // I
        bytes[2] === 0x46 && // F
        bytes[3] === 0x46 && // F
        bytes[8] === 0x57 && // W
        bytes[9] === 0x45 && // E
        bytes[10] === 0x42 && // B
        bytes[11] === 0x50 // P
      );
    case 'application/pdf':
      return (
        bytes[0] === 0x25 && // %
        bytes[1] === 0x50 && // P
        bytes[2] === 0x44 && // D
        bytes[3] === 0x46 && // F
        bytes[4] === 0x2d // -
      );
    default:
      return false;
  }
}

export function validateUploadedFile(input: {
  bytes: Uint8Array;
  mimeType: string;
  fileName: string;
  category: MediaCategory;
}): FileValidationResult {
  const { bytes, mimeType, fileName, category } = input;

  if (!ALLOWED_MEDIA_CATEGORIES.has(category)) {
    return { valid: false, error: 'Unsupported media category.' };
  }

  if (!fileName || fileName.length > 200) {
    return { valid: false, error: 'Invalid filename.' };
  }

  if (bytes.byteLength === 0) {
    return { valid: false, error: 'Uploaded file is empty.' };
  }

  const normalizedMime = mimeType.trim().toLowerCase();
  const isPdfCategory =
    category === 'resume-pdf' || category === 'research-pdf';

  if (isPdfCategory && !ALLOWED_PDF_MIMES.has(normalizedMime)) {
    return {
      valid: false,
      error: 'Only PDF documents are accepted for résumé and research papers.',
    };
  }

  const isAllowedImage = ALLOWED_IMAGE_MIMES.has(normalizedMime);
  const isAllowedPdf = ALLOWED_PDF_MIMES.has(normalizedMime);
  if (category === 'portrait' && !isAllowedImage) {
    return { valid: false, error: 'A portrait must be an image.' };
  }

  if (!isAllowedImage && !isAllowedPdf) {
    return {
      valid: false,
      error:
        'Unsupported file type. Only PNG, JPEG, WebP images and PDF documents are allowed.',
    };
  }

  const maxBytes =
    category === 'certificate'
      ? MAX_CERTIFICATE_UPLOAD_BYTES
      : isAllowedPdf
        ? MAX_PDF_UPLOAD_BYTES
        : MAX_IMAGE_UPLOAD_BYTES;
  if (bytes.byteLength > maxBytes) {
    return {
      valid: false,
      error:
        category === 'certificate'
          ? 'Certificate file exceeds the 10 MB size limit.'
          : isAllowedPdf
            ? 'PDF exceeds the 15 MB size limit.'
            : 'Image exceeds the 8 MB size limit.',
    };
  }

  const ext = fileName.includes('.')
    ? (fileName.split('.').pop() ?? '').toLowerCase()
    : '';
  const allowedExts = ALLOWED_EXTENSIONS_BY_MIME[normalizedMime];
  if (!ext || !allowedExts || !allowedExts.has(ext)) {
    return {
      valid: false,
      error: 'File extension does not match declared file content type.',
    };
  }

  if (!hasMatchingMagicBytes(bytes, normalizedMime)) {
    return {
      valid: false,
      error:
        'File binary signature failed verification. Rejecting mismatched or unsafe upload.',
    };
  }

  return {
    valid: true,
    normalizedExtension: EXTENSION_BY_MIME[normalizedMime],
  };
}

export function buildSafeStoragePath(input: {
  category: MediaCategory;
  originalName: string;
  extension: string;
}): string {
  const baseName = input.originalName
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);

  const monthStamp = new Date().toISOString().slice(0, 7);
  const token = crypto.randomUUID().slice(0, 12);
  const slugBase = baseName || 'asset';
  return `${input.category}/${monthStamp}/${token}-${slugBase}.${input.extension}`;
}
