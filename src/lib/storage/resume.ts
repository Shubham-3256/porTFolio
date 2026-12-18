export function getResumeDownloadHref(url: string, filename = 'resume.pdf'): string {
  if (url.startsWith('/')) return url;

  const href = new URL(url);
  if (!href.pathname.startsWith('/storage/v1/object/public/portfolio-public/')) return url;

  href.searchParams.set('download', filename);
  return href.href;
}
