import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ServiceWorker } from '@/components/shell/service-worker';

export const metadata: Metadata = {
  title: { default: 'CodeTrail', template: '%s · CodeTrail' },
  description: 'Don\'t just learn to code. Become someone who can build and explain what you built. A six-month path from complete beginner to full-stack builder.',
  applicationName: 'CodeTrail',
  appleWebApp: { capable: true, title: 'CodeTrail', statusBarStyle: 'default' },
  icons: {
    icon: [{ url: '/icons/icon.svg', type: 'image/svg+xml' }, { url: '/icons/icon-192.png', sizes: '192x192' }],
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#F8F7F2',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
          Skip to content
        </a>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
