import type { Metadata } from 'next';
import { SITE_NAME } from '@/config/site.config';

export const metadata: Metadata = {
  title: `Admin Console — ${SITE_NAME}`,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
