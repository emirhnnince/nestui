import { NestStudio } from '@/components/NestStudio';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://nestui.emirhnnince.dev';

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'NestUI',
    url: SITE_URL,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Web',
    license: 'https://opensource.org/licenses/MIT',
    description:
      'Yazılımcılar için sıfır bağımlılıklı, açık kaynaklı özel SVG ikon ve geliştirici emoji kütüphanesi.',
    author: {
      '@type': 'Person',
      name: 'Emirhan İnce',
      url: 'https://emirhnnince.dev',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NestStudio />
    </>
  );
}
