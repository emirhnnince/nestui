import Link from 'next/link';

const RELEASES = [
  {
    version: 'v0.2.0',
    date: '2026-12-16',
    title: 'DevTool Suite & Çoklu Framework Güncellemesi',
    items: [
      'Çoklu framework çıktısı: React/JSX, Vue 3, Svelte, Astro, SolidJS, CSS Data URI ve Figma SVG.',
      'Duo-Tone (çift renkli) ikon modu, animasyonlu SVG ikonlar, Tech Stack rozetleri, klavye tuşları ve Conventional Commits emojileri.',
      'Koleksiyon sepeti ile toplu .zip ve tek dosya TSX barrel indirme.',
      'CDN Raw SVG (/api/svg/[id]), JSON Manifest (/api/manifest.json), CLI (npx nestui add) ve Tailwind CSS eklentisi.',
      'SVG → JSX/Vue Playground (/playground), İkon Öner (/contribute), Favoriler & URL paylaşımı.',
    ],
  },
  {
    version: 'v0.1.0',
    date: '2026-12-16',
    title: 'İlk Açık Kaynak Sürümü',
    items: [
      '37 adet özel geliştirici ikonu ve vektör dev emojisi.',
      'Anlık arama, kategori filtreleme, boyut/renk özelleştirme ve SEO + OpenGraph altyapısı.',
    ],
  },
];

export default function ChangelogPage() {
  return (
    <main className="container" style={{ paddingTop: 36, paddingBottom: 60, maxWidth: 820 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>Sürüm Notları</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            NestUI güncellemeleri, yeni ikon setleri ve araç iyileştirmeleri.
          </p>
        </div>
        <Link className="btn" href="/">
          ← Stüdyoya Dön
        </Link>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {RELEASES.map((rel) => (
          <article key={rel.version} className="doc-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="badge">{rel.version}</span>
              <span style={{ fontSize: 12, color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}>
                {rel.date}
              </span>
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{rel.title}</h2>
            <ul style={{ paddingLeft: 18, color: 'var(--text-muted)', fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {rel.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </main>
  );
}
