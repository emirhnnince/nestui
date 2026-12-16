import type { Metadata } from 'next';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://nestui.emirhnnince.dev';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'NestUI — Yazılımcılar İçin Açık Kaynak Emoji & İkon Kütüphanesi',
  description:
    'Yazılımcılar için sıfır bağımlılıklı, açık kaynaklı özel SVG ikon ve geliştirici emoji kütüphanesi. Tek tıkla SVG, React JSX ve CSS çıktısı alın.',
  keywords: [
    'NestUI',
    'ikon kütüphanesi',
    'developer icons',
    'dev emojis',
    'svg icons',
    'react icons',
    'açık kaynak',
    'devtool',
  ],
  alternates: {
    canonical: '/',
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
    locale: 'tr_TR',
    url: SITE_URL,
    siteName: 'NestUI',
    title: 'NestUI — Yazılımcılar İçin Açık Kaynak Emoji & İkon Kütüphanesi',
    description:
      'Sıfır bağımlılık, tek tıkla SVG/React/CSS kopyalama ve geliştirici odaklı özel vektör emojiler.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'NestUI — Yazılımcılar İçin Açık Kaynak Emoji & İkon Kütüphanesi',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NestUI — Yazılımcılar İçin Açık Kaynak Emoji & İkon Kütüphanesi',
    description:
      'Sıfır bağımlılık, tek tıkla SVG/React/CSS kopyalama ve geliştirici odaklı özel vektör emojiler.',
    images: ['/opengraph-image'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
