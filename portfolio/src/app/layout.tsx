import type { Metadata } from 'next';
import { Inter_Tight, Source_Code_Pro } from 'next/font/google';
import { getCanonicalSiteUrl, SITE_CONFIG } from '@/config/site.config';
import { ThemeProvider } from '@/hooks/useTheme';
import { getPublicSiteSettings } from '@/lib/services/public-content';
import { getDefaultStaticSiteSettings } from '@/lib/services/mappers';
import './globals.css';
import '../styles/brutalist-tokens.css';

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter-tight',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const canonicalOrigin = getCanonicalSiteUrl();
  let settings = getDefaultStaticSiteSettings();
  try {
    settings = await getPublicSiteSettings();
  } catch {
    // Graceful metadata fallback if database is unreachable during build/startup
  }

  return {
    ...(canonicalOrigin
      ? {
          metadataBase: new URL(canonicalOrigin),
          alternates: { canonical: '/' },
        }
      : {}),
    title: settings.seoTitle,
    description: settings.seoDescription,
    icons: {
      icon: [
        { url: '/icon.svg', type: 'image/svg+xml' },
        { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    openGraph: settings.socialPreviewImage
      ? {
          title: settings.seoTitle,
          description: settings.seoDescription,
          images: [{ url: settings.socialPreviewImage }],
        }
      : {
          title: settings.seoTitle,
          description: settings.seoDescription,
        },
    twitter: {
      card: settings.socialPreviewImage ? 'summary_large_image' : 'summary',
      title: settings.seoTitle,
      description: settings.seoDescription,
      ...(settings.socialPreviewImage
        ? { images: [settings.socialPreviewImage] }
        : {}),
    },
  };
}

function buildThemeInitScript(defaultTheme: 'dark' | 'light'): string {
  return `
(function () {
  try {
    var key = '${SITE_CONFIG.themeStorageKey}';
    var saved = localStorage.getItem(key);
    var useDark = saved === 'dark' || (saved !== 'light' && '${defaultTheme}' === 'dark');
    if (useDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
})();
`;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let defaultTheme: 'dark' | 'light' = SITE_CONFIG.defaultTheme;
  try {
    const settings = await getPublicSiteSettings();
    defaultTheme = settings.defaultTheme;
  } catch {
    // Keep config default when DB cannot be queried
  }

  return (
    <html
      lang="en"
      data-design-system="brutalist"
      className={`${interTight.variable} ${sourceCodePro.variable}${defaultTheme === 'dark' ? ' dark' : ''}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: buildThemeInitScript(defaultTheme) }}
        />
      </head>
      <body className="min-h-screen bg-bg font-body text-text-primary antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:border focus:border-signal focus:bg-bg focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-wider focus:text-text-primary focus:shadow-lg"
        >
          Skip to main content
        </a>
        <ThemeProvider defaultTheme={defaultTheme}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
