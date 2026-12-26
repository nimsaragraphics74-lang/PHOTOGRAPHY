import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nimzara — Photography & Studio',
  description: 'Capture. Create. Cherish. Discover Nimzara Photography & Studio and thoughtfully crafted photography packages.',
  manifest: '/manifest.webmanifest',
  applicationName: 'Nimzara Admin',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Nimzara Admin',
  },
  icons: {
    icon: '/admin-icon.svg',
    apple: '/admin-icon.svg',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
