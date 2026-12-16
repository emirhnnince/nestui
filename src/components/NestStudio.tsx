'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  GLYPH_CATEGORIES,
  NEST_GLYPHS,
  type GlyphCategory,
  type GlyphKind,
  type NestGlyphItem,
} from '@/data/glyphs';
import { buildCssDataUri, buildRawSvg, buildReactSnippet } from '@/lib/export';

type ExportFormat = 'svg' | 'react' | 'css';

const PRESET_COLORS = [
  'currentColor',
  '#38bdf8',
  '#22c55e',
  '#a855f7',
  '#f59e0b',
  '#f43f5e',
];

export function NestStudio() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlyphCategory | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<GlyphKind | 'all'>('all');
  const [size, setSize] = useState(28);
  const [strokeWidth, setStrokeWidth] = useState(1.75);
  const [color, setColor] = useState('currentColor');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selected, setSelected] = useState<NestGlyphItem | null>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('svg');
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== searchRef.current) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSelected(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredGlyphs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NEST_GLYPHS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.shortcode.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, category, kindFilter]);

  const iconCount = useMemo(
    () => NEST_GLYPHS.filter((g) => g.kind === 'icon').length,
    []
  );
  const emojiCount = useMemo(
    () => NEST_GLYPHS.filter((g) => g.kind === 'emoji').length,
    []
  );

  const exportOpts = { size, strokeWidth, color };

  const activeCode = useMemo(() => {
    if (!selected) return '';
    if (exportFormat === 'svg') return buildRawSvg(selected, exportOpts);
    if (exportFormat === 'react') return buildReactSnippet(selected, exportOpts);
    return buildCssDataUri(selected, exportOpts);
  }, [selected, exportFormat, size, strokeWidth, color]);

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel(null), 1600);
    } catch {
      setCopiedLabel('Kopyalanamadı');
      setTimeout(() => setCopiedLabel(null), 1600);
    }
  }

  function downloadSvg(glyph: NestGlyphItem) {
    const svg = buildRawSvg(glyph, exportOpts);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${glyph.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <div className="brand">
            <span className="brand-mark">N</span>
            <span>NestUI</span>
            <span className="badge">v0.1 · MIT</span>
          </div>

          <div className="header-actions">
            <a className="btn" href="#kullanim">
              Dokümantasyon
            </a>
            <a
              className="btn"
              href="https://github.com/emirhnnince"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <button
              type="button"
              className="btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Tema değiştir"
            >
              {theme === 'dark' ? 'Açık Tema' : 'Koyu Tema'}
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-top">
            <div>
              <h1>Yazılımcılar için özel emoji &amp; ikon kütüphanesi.</h1>
              <p>
                Sıfır bağımlılıklı, açık kaynaklı vektör seti. Terminal, Git, AI ve
                üretim durumları için ikonları ve dev emojilerini anında SVG, React
                veya CSS olarak kopyala.
              </p>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{iconCount}</strong> İkon
              </div>
              <div className="hero-stat">
                <strong>{emojiCount}</strong> Dev Emoji
              </div>
              <div className="hero-stat">
                <strong>0</strong> Bağımlılık
              </div>
            </div>
          </div>
        </section>

        <section className="toolbar" aria-label="Filtreler ve özelleştirme">
          <div className="toolbar-row">
            <div className="search-box">
              <input
                ref={searchRef}
                type="search"
                className="search-input"
                placeholder="İkon, emoji veya etiket ara (örn. terminal, git, ship, bug)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="İkon veya emoji ara"
              />
              <span className="kbd-hint">/</span>
            </div>

            <div className="pill-group" role="tablist" aria-label="Tür filtresi">
              <button
                type="button"
                className={`pill ${kindFilter === 'all' ? 'active' : ''}`}
                onClick={() => setKindFilter('all')}
              >
                Hepsi ({NEST_GLYPHS.length})
              </button>
              <button
                type="button"
                className={`pill ${kindFilter === 'icon' ? 'active' : ''}`}
                onClick={() => setKindFilter('icon')}
              >
                İkonlar ({iconCount})
              </button>
              <button
                type="button"
                className={`pill ${kindFilter === 'emoji' ? 'active' : ''}`}
                onClick={() => setKindFilter('emoji')}
              >
                Dev Emojileri ({emojiCount})
              </button>
            </div>
          </div>

          <div className="toolbar-row">
            <div className="pill-group" role="tablist" aria-label="Kategori filtresi">
              {GLYPH_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`pill ${category === cat.id ? 'active' : ''}`}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="customizer">
            <label className="control-item">
              <span>Boyut: {size}px</span>
              <input
                type="range"
                min={16}
                max={48}
                step={2}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              />
            </label>

            <label className="control-item">
              <span>Kalınlık: {strokeWidth}</span>
              <input
                type="range"
                min={1.25}
                max={2.5}
                step={0.25}
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
              />
            </label>

            <div className="control-item">
              <span>Renk:</span>
              <div className="color-dots">
                {PRESET_COLORS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`color-dot ${color === preset ? 'active' : ''}`}
                    style={{
                      background:
                        preset === 'currentColor'
                          ? 'linear-gradient(135deg, #fafafa 50%, #3f3f46 50%)'
                          : preset,
                    }}
                    title={preset}
                    onClick={() => setColor(preset)}
                    aria-label={`Renk ${preset}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {filteredGlyphs.length === 0 ? (
          <div className="empty-state">
            <p>
              <strong>&ldquo;{query}&rdquo;</strong> için eşleşen ikon veya emoji
              bulunamadı.
            </p>
          </div>
        ) : (
          <section className="glyph-grid" aria-label="İkon ve emoji listesi">
            {filteredGlyphs.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`glyph-card ${selected?.id === item.id ? 'selected' : ''}`}
                onClick={() => setSelected(item)}
              >
                <span className="glyph-kind-tag">
                  {item.kind === 'emoji' ? 'emoji' : 'svg'}
                </span>
                <div className="glyph-preview">
                  <svg
                    width={size}
                    height={size}
                    viewBox={item.viewBox}
                    fill="none"
                    stroke={item.supportsStroke ? color : undefined}
                    strokeWidth={item.supportsStroke ? strokeWidth : undefined}
                    strokeLinecap={item.supportsStroke ? 'round' : undefined}
                    strokeLinejoin={item.supportsStroke ? 'round' : undefined}
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: item.svgContent }}
                  />
                </div>
                <span className="glyph-name">{item.name}</span>
                <span className="glyph-short">{item.shortcode}</span>
              </button>
            ))}
          </section>
        )}

        <section id="kullanim" className="docs">
          <h2>Hızlı Kullanım &amp; Açık Kaynak Entegrasyonu</h2>
          <div className="docs-grid">
            <article className="doc-card">
              <h3>1. React / Next.js Bileşeni</h3>
              <p>
                Harici paket kurmadan <code>src/lib/nestui.tsx</code> bileşenini
                projene kopyala ve doğrudan kullan:
              </p>
              <pre className="code-block">
{`import { NestGlyph } from '@/lib/nestui';

<NestGlyph name="terminal" size={24} />
<NestGlyph name="emoji-ship" size={28} />`}
              </pre>
            </article>

            <article className="doc-card">
              <h3>2. Tek Tıkla SVG &amp; CSS</h3>
              <p>
                Herhangi bir ikona veya dev emojisine tıkla; özelleştirdiğin
                boyut, renk ve kalınlıkla ham SVG, JSX veya CSS Data URI çıktısını
                al.
              </p>
              <pre className="code-block">
{`.badge-ship::before {
  content: "";
  background-image: url("data:image/svg+xml,...");
}`}
              </pre>
            </article>
          </div>
        </section>
      </main>

      <footer className="container footer">
        <span>
          NestUI · Emirhan İnce tarafından geliştirilen açık kaynak devtool projesi (MIT).
        </span>
        <span>
          <a href="https://emirhnnince.dev" target="_blank" rel="noopener noreferrer">
            emirhnnince.dev
          </a>
        </span>
      </footer>

      {selected && (
        <div
          className="modal-backdrop"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>{selected.name}</h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                  {selected.description} · <code>{selected.shortcode}</code>
                </p>
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => setSelected(null)}
              >
                Kapat
              </button>
            </div>

            <div className="modal-stage">
              <div className="stage-box">
                <svg
                  width={Math.max(size, 40)}
                  height={Math.max(size, 40)}
                  viewBox={selected.viewBox}
                  fill="none"
                  stroke={selected.supportsStroke ? color : undefined}
                  strokeWidth={selected.supportsStroke ? strokeWidth : undefined}
                  strokeLinecap={selected.supportsStroke ? 'round' : undefined}
                  strokeLinejoin={selected.supportsStroke ? 'round' : undefined}
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: selected.svgContent }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
                <div>
                  <strong>Tür:</strong>{' '}
                  {selected.kind === 'emoji' ? 'Geliştirici Emojisi' : 'Vektör İkon'}
                </div>
                <div>
                  <strong>Etiketler:</strong> {selected.tags.join(', ')}
                </div>
              </div>
            </div>

            <div className="pill-group">
              <button
                type="button"
                className={`pill ${exportFormat === 'svg' ? 'active' : ''}`}
                onClick={() => setExportFormat('svg')}
              >
                SVG
              </button>
              <button
                type="button"
                className={`pill ${exportFormat === 'react' ? 'active' : ''}`}
                onClick={() => setExportFormat('react')}
              >
                React / JSX
              </button>
              <button
                type="button"
                className={`pill ${exportFormat === 'css' ? 'active' : ''}`}
                onClick={() => setExportFormat('css')}
              >
                CSS Data URI
              </button>
            </div>

            <pre className="code-block">{activeCode}</pre>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => copyText(activeCode, 'Kod kopyalandı')}
              >
                {copiedLabel === 'Kod kopyalandı' ? 'Kopyalandı ✓' : 'Kodu Kopyala'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => copyText(selected.shortcode, 'Shortcode kopyalandı')}
              >
                {copiedLabel === 'Shortcode kopyalandı'
                  ? 'Shortcode Kopyalandı ✓'
                  : 'Shortcode Kopyala'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => downloadSvg(selected)}
              >
                .svg İndir
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
