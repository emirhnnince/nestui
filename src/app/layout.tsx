import type { Metadata } from 'next';
import { CommandPalette } from '@/components/CommandPalette';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://nestui.emirhnnince.dev';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'NestUI — Open-Source Emoji & Icon Library for Developers',
  description:
    'Zero-dependency, open-source SVG icon and custom developer emoji library. Copy as SVG, React JSX, Vue, Svelte, PNG, or Figma-ready markup.',
  keywords: [
    'NestUI',
    'developer icons',
    'dev emojis',
    'svg icons',
    'react icons',
    'open source',
    'devtool',
    'ikon kütüphanesi',
  ],
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      tr: '/?lang=tr',
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['tr_TR'],
    url: SITE_URL,
    siteName: 'NestUI',
    title: 'NestUI — Open-Source Emoji & Icon Library for Developers',
    description:
      'Zero-dependency vector icons & custom dev emojis. Instant SVG, React, Vue, Svelte, PNG & Figma export.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'NestUI — Open-Source Emoji & Icon Library for Developers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NestUI — Open-Source Emoji & Icon Library for Developers',
    description:
      'Zero-dependency vector icons & custom dev emojis. Instant SVG, React, Vue, Svelte, PNG & Figma export.',
    images: ['/opengraph-image'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <CommandPalette />
        {children}
      </body>
    </html>
  );
}
