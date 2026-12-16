'use client';

import Link from 'next/link';
import { NestLogo } from '@/components/NestLogo';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  GLYPH_CATEGORIES,
  NEST_GLYPHS,
  type GlyphCategory,
  type GlyphKind,
  type NestGlyphItem,
} from '@/data/glyphs';
import {
  buildAstroSnippet,
  buildBarrelTsx,
  buildCssDataUri,
  buildFigmaSvg,
  buildRawSvg,
  buildReactSnippet,
  buildSolidSnippet,
  buildSvelteSnippet,
  buildVueSnippet,
  getSvgByteStats,
} from '@/lib/export';
import { TAILWIND_PLUGIN_SNIPPET } from '@/lib/tailwind-plugin';
import { buildZipBlob } from '@/lib/zip';

type ExportFormat = 'svg' | 'react' | 'vue' | 'svelte' | 'astro' | 'solid' | 'css';
type QuickView = 'all' | 'popular' | 'favorites' | 'recents';

const PRESET_COLORS = [
  'currentColor',
  '#38bdf8',
  '#22c55e',
  '#a855f7',
  '#f59e0b',
  '#f43f5e',
];

const LS_FAVS = 'nestui:favorites:v1';
const LS_RECENTS = 'nestui:recents:v1';
const LS_PALETTE = 'nestui:palette:v1';

export function NestStudio() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlyphCategory | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<GlyphKind | 'all'>('all');
  const [quickView, setQuickView] = useState<QuickView>('all');
  const [size, setSize] = useState(28);
  const [strokeWidth, setStrokeWidth] = useState(1.75);
  const [color, setColor] = useState('currentColor');
  const [duotone, setDuotone] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selected, setSelected] = useState<NestGlyphItem | null>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('svg');
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const [trayIds, setTrayIds] = useState<string[]>([]);
  const [popularIds, setPopularIds] = useState<string[]>([]);
  const [customColors, setCustomColors] = useState<string[]>([]);

  const searchRef = useRef<HTMLInputElement>(null);

  // Hydrate URL params & localStorage
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('q')) setQuery(params.get('q') || '');
    if (params.get('cat')) setCategory((params.get('cat') as GlyphCategory) || 'all');
    if (params.get('kind')) setKindFilter((params.get('kind') as GlyphKind) || 'all');
    if (params.get('size')) setSize(Number(params.get('size')) || 28);
    if (params.get('stroke')) setStrokeWidth(Number(params.get('stroke')) || 1.75);
    if (params.get('color')) setColor(params.get('color') || 'currentColor');
    if (params.get('duotone') === '1') setDuotone(true);

    try {
      const savedFavs = JSON.parse(localStorage.getItem(LS_FAVS) || '[]');
      if (Array.isArray(savedFavs)) setFavorites(savedFavs);
      const savedRecents = JSON.parse(localStorage.getItem(LS_RECENTS) || '[]');
      if (Array.isArray(savedRecents)) setRecents(savedRecents);
      const savedPalette = JSON.parse(localStorage.getItem(LS_PALETTE) || '[]');
      if (Array.isArray(savedPalette)) setCustomColors(savedPalette);
    } catch {}
  }, []);

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.stats)) {
          setPopularIds(d.stats.map((s: { glyph_id: string }) => s.glyph_id));
        }
      })
      .catch(() => {});
  }, []);

  // Sync URL params cleanly
  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (category !== 'all') params.set('cat', category);
    if (kindFilter !== 'all') params.set('kind', kindFilter);
    if (size !== 28) params.set('size', String(size));
    if (strokeWidth !== 1.75) params.set('stroke', String(strokeWidth));
    if (color !== 'currentColor') params.set('color', color);
    if (duotone) params.set('duotone', '1');
    const qs = params.toString();
    const nextUrl = qs ? `?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }, [query, category, kindFilter, size, strokeWidth, color, duotone]);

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
      if (quickView === 'favorites' && !favorites.includes(item.id)) return false;
      if (quickView === 'recents' && !recents.includes(item.id)) return false;
      if (quickView === 'popular' && !popularIds.includes(item.id)) return false;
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
  }, [query, category, kindFilter, quickView, favorites, recents]);

  const iconCount = useMemo(
    () => NEST_GLYPHS.filter((g) => g.kind === 'icon' || g.kind === 'animated').length,
    []
  );
  const emojiCount = useMemo(
    () => NEST_GLYPHS.filter((g) => g.kind === 'emoji').length,
    []
  );

  const exportOpts = { size, strokeWidth, color, duotone };

  const activeCode = useMemo(() => {
    if (!selected) return '';
    switch (exportFormat) {
      case 'svg':
        return buildRawSvg(selected, exportOpts);
      case 'react':
        return buildReactSnippet(selected, exportOpts);
      case 'vue':
        return buildVueSnippet(selected, exportOpts);
      case 'svelte':
        return buildSvelteSnippet(selected, exportOpts);
      case 'astro':
        return buildAstroSnippet(selected, exportOpts);
      case 'solid':
        return buildSolidSnippet(selected, exportOpts);
      case 'css':
        return buildCssDataUri(selected, exportOpts);
    }
  }, [selected, exportFormat, size, strokeWidth, color, duotone]);

  const byteStats = useMemo(() => {
    if (!selected) return null;
    return getSvgByteStats(buildRawSvg(selected, exportOpts));
  }, [selected, size, strokeWidth, color, duotone]);

  function openInspector(item: NestGlyphItem) {
    setSelected(item);
    setRecents((prev) => {
      const next = [item.id, ...prev.filter((id) => id !== item.id)].slice(0, 12);
      try {
        localStorage.setItem(LS_RECENTS, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  function toggleFavorite(id: string) {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(LS_FAVS, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  function toggleTray(id: string) {
    setTrayIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function trackUsage(id: string) {
    fetch('/api/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    }).catch(() => {});
  }

  function saveColorToPalette(hex: string) {
    if (hex === 'currentColor' || PRESET_COLORS.includes(hex) || customColors.includes(hex)) return;
    const next = [hex, ...customColors].slice(0, 6);
    setCustomColors(next);
    try {
      localStorage.setItem(LS_PALETTE, JSON.stringify(next));
    } catch {}
  }

  function downloadAllThemeZip() {
    const blob = buildZipBlob(
      NEST_GLYPHS.map((g) => ({
        name: `${g.id}.svg`,
        content: buildRawSvg(g, exportOpts),
      }))
    );
    downloadFile('nestui-full-theme.zip', blob);
  }

  async function copyText(text: string, label: string, glyphId?: string) {
    if (glyphId) trackUsage(glyphId);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel(null), 1600);
    } catch {
      setCopiedLabel('Kopyalanamadı');
      setTimeout(() => setCopiedLabel(null), 1600);
    }
  }

  function downloadFile(filename: string, content: Blob | string, type = 'text/plain;charset=utf-8') {
    const blob = content instanceof Blob ? content : new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadTrayZip() {
    const items = NEST_GLYPHS.filter((g) => trayIds.includes(g.id));
    if (!items.length) return;
    const blob = buildZipBlob(
      items.map((g) => ({
        name: `${g.id}.svg`,
        content: buildRawSvg(g, exportOpts),
      }))
    );
    downloadFile('nestui-icons.zip', blob);
  }

  function downloadTrayBarrel() {
    const items = NEST_GLYPHS.filter((g) => trayIds.includes(g.id));
    if (!items.length) return;
    downloadFile('nestui-icons.tsx', buildBarrelTsx(items, exportOpts));
  }

  function renderGlyphSvg(item: NestGlyphItem, renderSize: number) {
    const duotoneLayer =
      duotone && item.supportsDuotone && item.duotoneContent
        ? `<g fill="${color}" fill-opacity="0.18">${item.duotoneContent}</g>`
        : '';
    return (
      <svg
        width={renderSize}
        height={renderSize}
        viewBox={item.viewBox}
        fill="none"
        stroke={item.supportsStroke ? color : undefined}
        strokeWidth={item.supportsStroke ? strokeWidth : undefined}
        strokeLinecap={item.supportsStroke ? 'round' : undefined}
        strokeLinejoin={item.supportsStroke ? 'round' : undefined}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: `${duotoneLayer}${item.svgContent}` }}
      />
    );
  }

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <div className="brand">
            <NestLogo size={30} showWordmark />
            <span className="badge">v0.2 · MIT</span>
          </div>

          <div className="header-actions">
            <nav className="desktop-nav" aria-label="Ana menü">
              <Link className="btn" href="/playground">
                SVG → JSX
              </Link>
              <Link className="btn" href="/contribute">
                İkon Öner
              </Link>
              <Link className="btn" href="/changelog">
                Sürümler
              </Link>
              <a
                className="btn"
                href="https://github.com/emirhnnince/nestui"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </nav>

            <button
              type="button"
              className="btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Tema değiştir"
            >
              {theme === 'dark' ? 'Açık' : 'Koyu'}
            </button>

            <button
              type="button"
              className="btn mobile-only"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Menüyü aç/kapat"
            >
              {mobileMenuOpen ? 'Kapat' : 'Menü'}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-drawer" aria-label="Mobil menü">
            <Link className="btn" href="/playground" onClick={() => setMobileMenuOpen(false)}>
              SVG → JSX Dönüştürücü
            </Link>
            <Link className="btn" href="/contribute" onClick={() => setMobileMenuOpen(false)}>
              İkon Öner &amp; Katkıda Bulun
            </Link>
            <Link className="btn" href="/changelog" onClick={() => setMobileMenuOpen(false)}>
              Sürüm Notları
            </Link>
            <a
              className="btn"
              href="https://github.com/emirhnnince/nestui"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
            >
              GitHub Deposu →
            </a>
          </nav>
        )}
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-top">
            <div>
              <h1>Yazılımcılar için özel emoji &amp; ikon kütüphanesi.</h1>
              <p>
                Sıfır bağımlılıklı, açık kaynaklı vektör seti. React, Vue, Svelte,
                Astro, Solid, Figma veya Markdown README için tek tıkla kopyala.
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
                placeholder="İkon, emoji veya etiket ara (örn. terminal, git, ship, ts, spin)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="İkon veya emoji ara"
              />
              <span className="kbd-hint">/</span>
            </div>

            <div className="pill-group" role="tablist" aria-label="Hızlı görünüm">
              <button
                type="button"
                className={`pill ${quickView === 'all' ? 'active' : ''}`}
                onClick={() => setQuickView('all')}
              >
                Tümü ({NEST_GLYPHS.length})
              </button>
              <button
                type="button"
                className={`pill ${quickView === 'popular' ? 'active' : ''}`}
                onClick={() => setQuickView('popular')}
              >
                Popüler
              </button>
              <button
                type="button"
                className={`pill ${quickView === 'favorites' ? 'active' : ''}`}
                onClick={() => setQuickView('favorites')}
              >
                ★ Favoriler ({favorites.length})
              </button>
              <button
                type="button"
                className={`pill ${quickView === 'recents' ? 'active' : ''}`}
                onClick={() => setQuickView('recents')}
              >
                Son Kullanılanlar ({recents.length})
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

            <div className="pill-group">
              <button
                type="button"
                className={`pill ${kindFilter === 'all' ? 'active' : ''}`}
                onClick={() => setKindFilter('all')}
              >
                Hepsi
              </button>
              <button
                type="button"
                className={`pill ${kindFilter === 'icon' ? 'active' : ''}`}
                onClick={() => setKindFilter('icon')}
              >
                İkon
              </button>
              <button
                type="button"
                className={`pill ${kindFilter === 'emoji' ? 'active' : ''}`}
                onClick={() => setKindFilter('emoji')}
              >
                Emoji
              </button>
              <button
                type="button"
                className={`pill ${kindFilter === 'animated' ? 'active' : ''}`}
                onClick={() => setKindFilter('animated')}
              >
                Animasyon
              </button>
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

            <label className="control-item" style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={duotone}
                onChange={(e) => setDuotone(e.target.checked)}
              />
              <span>Duo-Tone</span>
            </label>

            <div className="control-item">
              <span>Renk:</span>
              <div className="color-dots">
                {[...PRESET_COLORS, ...customColors].map((preset) => (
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
                <input
                  type="color"
                  value={color === 'currentColor' ? '#38bdf8' : color}
                  onChange={(e) => setColor(e.target.value)}
                  title="Özel marka rengi seç"
                  style={{ width: 24, height: 24, border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 }}
                  aria-label="Özel renk seç"
                />
                {color !== 'currentColor' && !PRESET_COLORS.includes(color) && !customColors.includes(color) && (
                  <button
                    type="button"
                    className="btn"
                    style={{ height: 24, padding: '0 8px', fontSize: 11 }}
                    onClick={() => saveColorToPalette(color)}
                  >
                    + Palete Kaydet
                  </button>
                )}
              </div>
            </div>

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn"
                style={{ height: 28, fontSize: 12 }}
                onClick={downloadAllThemeZip}
              >
                Tüm Seti .ZIP İndir
              </button>
              <button
                type="button"
                className="btn"
                style={{ height: 28, fontSize: 12 }}
                onClick={() => copyText(window.location.href, 'share-url')}
              >
              {copiedLabel === 'share-url' ? 'Link Kopyalandı ✓' : 'Ayarları Paylaş'}
              </button>
            </div>
          </div>
        </section>

        {filteredGlyphs.length === 0 ? (
          <div className="empty-state">
            <p>Eşleşen ikon veya emoji bulunamadı.</p>
          </div>
        ) : (
          <section className="glyph-grid" aria-label="İkon ve emoji listesi">
            {filteredGlyphs.map((item) => {
              const isFav = favorites.includes(item.id);
              const inTray = trayIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`glyph-card ${selected?.id === item.id ? 'selected' : ''}`}
                  onClick={() => openInspector(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openInspector(item);
                    }
                  }}
                >
                  <div
                    className={`card-actions ${isFav || inTray ? 'pinned' : ''}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className={`mini-btn ${isFav ? 'active' : ''}`}
                      title="Favoriye ekle"
                      onClick={() => toggleFavorite(item.id)}
                    >
                      ★
                    </button>
                    <button
                      type="button"
                      className={`mini-btn ${inTray ? 'active' : ''}`}
                      title="Koleksiyon sepetine ekle"
                      onClick={() => toggleTray(item.id)}
                    >
                      {inTray ? '✓' : '+'}
                    </button>
                  </div>

                  <span className="glyph-kind-tag">{item.kind}</span>
                  <div className="glyph-preview">{renderGlyphSvg(item, size)}</div>
                  <span className="glyph-name">{item.name}</span>
                  <span className="glyph-short">{item.shortcode}</span>
                </div>
              );
            })}
          </section>
        )}

        <section id="kullanim" className="docs">
          <h2>CLI, CDN, Tailwind &amp; Açık Kaynak Entegrasyonu</h2>
          <div className="docs-grid">
            <article className="doc-card">
              <h3>1. CLI ile Doğrudan Ekle</h3>
              <p>Seçtiğin ikonu doğrudan projendeki bileşen klasörüne indir:</p>
              <pre className="code-block">
{`npx nestui list
npx nestui add terminal --dir src/components/icons`}
              </pre>
            </article>

            <article className="doc-card">
              <h3>2. Markdown README &amp; Raw SVG CDN</h3>
              <p>GitHub README veya dokümanlarda doğrudan URL üzerinden kullan:</p>
              <pre className="code-block">
{`![Ship](https://nestui.emirhnnince.dev/api/svg/emoji-ship?size=24)
# JSON Manifest (Raycast / VS Code):
GET /api/manifest.json`}
              </pre>
            </article>

            <article className="doc-card">
              <h3>3. Tailwind CSS Eklentisi</h3>
              <p>CSS mask tabanlı tek satır Tailwind kullanımı:</p>
              <pre className="code-block">{TAILWIND_PLUGIN_SNIPPET}</pre>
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

      {trayIds.length > 0 && (
        <div className="tray-bar" role="region" aria-label="Seçili koleksiyon">
          <span style={{ fontSize: 13, fontWeight: 600 }}>
            {trayIds.length} öğe seçildi
          </span>
          <button type="button" className="btn btn-primary" onClick={downloadTrayZip}>
            .ZIP İndir
          </button>
          <button type="button" className="btn" onClick={downloadTrayBarrel}>
            icons.tsx İndir
          </button>
          <button type="button" className="btn" onClick={() => setTrayIds([])}>
            Temizle
          </button>
        </div>
      )}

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
                  {byteStats && (
                    <span>
                      {' '}
                      · {byteStats.bytes} B (~{byteStats.estimatedGzip} B gzip)
                    </span>
                  )}
                </p>
              </div>
              <button type="button" className="btn" onClick={() => setSelected(null)}>
                Kapat
              </button>
            </div>

            <div className="modal-stage">
              <div className="stage-box">{renderGlyphSvg(selected, Math.max(size, 40))}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
                <div>
                  <strong>Etiketler:</strong> {selected.tags.join(', ')}
                </div>
                <div>
                  <strong>CDN URL:</strong>{' '}
                  <code>/api/svg/{selected.id}</code>
                </div>
              </div>
            </div>

            <div className="preview-strip" aria-label="Canlı bileşen önizlemesi">
              <button type="button" className="btn btn-primary">
                {renderGlyphSvg(selected, 16)}
                <span>Deploy Et</span>
              </button>
              <span className="preview-badge">
                {renderGlyphSvg(selected, 14)}
                <span>v0.2.0 Hazır</span>
              </span>
              <span className="preview-terminal">
                {renderGlyphSvg(selected, 14)}
                <span>$ nestui add {selected.id}</span>
              </span>
            </div>

            <div className="pill-group">
              {(
                [
                  ['svg', 'SVG'],
                  ['react', 'React'],
                  ['vue', 'Vue 3'],
                  ['svelte', 'Svelte'],
                  ['astro', 'Astro'],
                  ['solid', 'SolidJS'],
                  ['css', 'CSS'],
                ] as [ExportFormat, string][]
              ).map(([fmt, label]) => (
                <button
                  key={fmt}
                  type="button"
                  className={`pill ${exportFormat === fmt ? 'active' : ''}`}
                  onClick={() => setExportFormat(fmt)}
                >
                  {label}
                </button>
              ))}
            </div>

            <pre className="code-block">{activeCode}</pre>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => copyText(activeCode, 'code', selected.id)}
              >
                {copiedLabel === 'code' ? 'Kopyalandı ✓' : 'Kodu Kopyala'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => copyText(buildFigmaSvg(selected, exportOpts), 'figma', selected.id)}
              >
                {copiedLabel === 'figma' ? 'Figma Kopyalandı ✓' : 'Figma SVG Kopyala'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => copyText(selected.shortcode, 'short')}
              >
                {copiedLabel === 'short' ? 'Shortcode ✓' : 'Shortcode'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => downloadFile(`${selected.id}.svg`, buildRawSvg(selected, exportOpts), 'image/svg+xml')}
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
