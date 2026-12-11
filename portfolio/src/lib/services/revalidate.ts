import { revalidatePath, revalidateTag } from 'next/cache';

export const PUBLIC_CONTENT_TAG = 'portfolio-content';

export function revalidatePublicPortfolio(): void {
  revalidateTag(PUBLIC_CONTENT_TAG);
  revalidatePath('/', 'layout');
}
