import { revalidatePath } from 'next/cache';

/**
 * Revalidates public Next.js routes immediately when admin content changes.
 * Also invalidates renamed/removed project slug paths so stale pages cannot linger.
 */
export function revalidatePublicPortfolio(extraPaths: readonly string[] = []): void {
  try {
    revalidatePath('/', 'page');
    revalidatePath('/', 'layout');
    revalidatePath('/projects/[slug]', 'page');
    for (const rawPath of extraPaths) {
      const cleanPath = rawPath.trim();
      if (cleanPath.startsWith('/')) {
        revalidatePath(cleanPath, 'page');
      }
    }
  } catch {
    // Revalidation calls outside active Next request context (e.g., CLI tests) safely no-op.
  }
}
