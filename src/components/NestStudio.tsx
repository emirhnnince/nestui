'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { NestLogo } from '@/components/NestLogo';
import {
  GLYPH_CATEGORIES,
  NEST_GLYPHS,
  type GlyphCategory,
  type GlyphKind,
  type NestGlyphItem,
} from '@/data/glyphs';
import { STARTER_PACKS, type StarterPack } from '@/data/packs';
import {
  applyLayerColors,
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
import { TRANSLATIONS, type Lang } from '@/lib/i18n';
import { downloadRasterIcon } from '@/lib/raster';
import { scoreGlyphMatch } from '@/lib/search';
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

const CATEGORY_LABELS_EN: Record<string, string> = {
  all: 'All',
  dev: 'Dev & Code',
  git: 'Git & Version',
  ai: 'AI & Automation',
  status: 'Status & System',
  stack: 'Tech Stack',
  keys: 'Keycaps',
  animated: 'Animated',
  emoji: 'Dev Emojis',
};

const LS_FAVS = 'nestui:favorites:v1';
const LS_RECENTS = 'nestui:recents:v1';
const LS_PALETTE = 'nestui:palette:v1';
const LS_LANG = 'nestui:lang:v1';

export function NestStudio() {
  const [lang, setLang] = useState<Lang>('en');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlyphCategory | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<GlyphKind | 'all'>('all');
  const [quickView, setQuickView] = useState<QuickView>('all');
  const [size, setSize] = useState(28);
  const [strokeWidth, setStrokeWidth] = useState(1.75);
  const [color, setColor] = useState('currentColor');
  const [duotone, setDuotone] = useState(false);
  const [a11y, setA11y] = useState(false);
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
  const [customGlyphs, setCustomGlyphs] = useState<NestGlyphItem[]>([]);
  const [layerColors, setLayerColors] = useState<Record<number, string>>({});
  const [rasterScale, setRasterScale] = useState<24 | 48 | 96 | 128>(96);
  const [dragActive, setDragActive] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang === 'tr' || paramLang === 'en') {
      setLang(paramLang);
    } else {
      try {
        const savedLang = localStorage.getItem(LS_LANG);
        if (savedLang === 'tr' || savedLang === 'en') setLang(savedLang);
      } catch {}
    }

    if (params.get('q')) setQuery(params.get('q') || '');
    if (params.get('cat')) setCategory((params.get('cat') as GlyphCategory) || 'all');
    if (params.get('kind')) setKindFilter((params.get('kind') as GlyphKind) || 'all');
    if (params.get('size')) setSize(Number(params.get('size')) || 28);
    if (params.get('stroke')) setStrokeWidth(Number(params.get('stroke')) || 1.75);
    if (params.get('color')) setColor(params.get('color') || 'currentColor');
    if (params.get('duotone') === '1') setDuotone(true);
    if (params.get('a11y') === '1') setA11y(true);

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
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LS_LANG, lang);
    } catch {}
  }, [lang]);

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

  useEffect(() => {
    const params = new URLSearchParams();
    if (lang !== 'en') params.set('lang', lang);
    if (query) params.set('q', query);
    if (category !== 'all') params.set('cat', category);
    if (kindFilter !== 'all') params.set('kind', kindFilter);
    if (size !== 28) params.set('size', String(size));
    if (strokeWidth !== 1.75) params.set('stroke', String(strokeWidth));
    if (color !== 'currentColor') params.set('color', color);
    if (duotone) params.set('duotone', '1');
    if (a11y) params.set('a11y', '1');
    const qs = params.toString();
    const nextUrl = qs ? `?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }, [lang, query, category, kindFilter, size, strokeWidth, color, duotone, a11y]);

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

  const allGlyphs = useMemo(() => [...customGlyphs, ...NEST_GLYPHS], [customGlyphs]);

  const filteredGlyphs = useMemo(() => {
    const base = allGlyphs.filter((item) => {
      if (quickView === 'favorites' && !favorites.includes(item.id)) return false;
      if (quickView === 'recents' && !recents.includes(item.id)) return false;
      if (quickView === 'popular' && !popularIds.includes(item.id)) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      return true;
    });

    if (!query.trim()) return base;

    return base
      .map((item) => ({ item, score: scoreGlyphMatch(item, query) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);
  }, [allGlyphs, query, category, kindFilter, quickView, favorites, recents, popularIds]);

  const iconCount = useMemo(
    () => allGlyphs.filter((g) => g.kind === 'icon' || g.kind === 'animated').length,
    [allGlyphs]
  );
  const emojiCount = useMemo(
    () => allGlyphs.filter((g) => g.kind === 'emoji').length,
    [allGlyphs]
  );

  const exportOpts = { size, strokeWidth, color, duotone, a11y, layerColors };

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
  }, [selected, exportFormat, size, strokeWidth, color, duotone, a11y, layerColors]);

  const byteStats = useMemo(() => {
    if (!selected) return null;
    return getSvgByteStats(buildRawSvg(selected, exportOpts));
  }, [selected, size, strokeWidth, color, duotone, a11y, layerColors]);

  const selectedLayers = useMemo(() => {
    if (!selected) return [];
    const matches = Array.from(selected.svgContent.matchAll(/<(path|circle|rect|ellipse|polygon)\b([^>]*)>/gi));
    return matches.map((m, idx) => {
      const fillMatch = m[2].match(/fill="([^"]*)"/i);
      const strokeMatch = m[2].match(/stroke="([^"]*)"/i);
      const defaultHex =
        (fillMatch && fillMatch[1] !== 'none' ? fillMatch[1] : null) ||
        (strokeMatch && strokeMatch[1] !== 'none' ? strokeMatch[1] : null) ||
        (color === 'currentColor' ? '#38bdf8' : color);
      return {
        index: idx,
        tag: m[1],
        currentColor: layerColors[idx] || defaultHex,
      };
    });
  }, [selected, layerColors, color]);

  function openInspector(item: NestGlyphItem) {
    setSelected(item);
    setLayerColors({});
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

  async function importSvgFiles(fileList: FileList | null) {
    if (!fileList) return;
    const imported: NestGlyphItem[] = [];
    for (const file of Array.from(fileList)) {
      if (!file.name.toLowerCase().endsWith('.svg')) continue;
      const text = await file.text();
      const innerMatch = text.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
      const viewBoxMatch = text.match(/viewBox=["']([^"']+)["']/i);
      const base = file.name.replace(/\.svg$/i, '').replace(/[^a-zA-Z0-9_-]/g, '-');
      const pascal = base
        .split(/[-_]+/)
        .filter(Boolean)
        .map((s) => s[0].toUpperCase() + s.slice(1))
        .join('');
      imported.push({
        id: `local-${base}-${Date.now()}`,
        name: pascal || 'LocalIcon',
        shortcode: `:${base}:`,
        kind: 'icon',
        category: 'dev',
        tags: ['local', 'imported', base],
        viewBox: viewBoxMatch ? viewBoxMatch[1] : '0 0 24 24',
        supportsStroke: !/fill="#/i.test(text),
        description: lang === 'en' ? 'Imported local SVG icon.' : 'Yerel içe aktarılan SVG ikonu.',
        svgContent: innerMatch ? innerMatch[1].trim() : text,
      });
    }
    if (imported.length) {
      setCustomGlyphs((prev) => [...imported, ...prev]);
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

  function downloadPackZip(pack: StarterPack) {
    const items = allGlyphs.filter((g) => pack.glyphIds.includes(g.id));
    if (!items.length) return;
    const blob = buildZipBlob(
      items.map((g) => ({
        name: `${g.id}.svg`,
        content: buildRawSvg(g, exportOpts),
      }))
    );
    downloadFile(`${pack.id}.zip`, blob);
  }

  function downloadPackTsx(pack: StarterPack) {
    const items = allGlyphs.filter((g) => pack.glyphIds.includes(g.id));
    if (!items.length) return;
    downloadFile(`${pack.id}.tsx`, buildBarrelTsx(items, exportOpts));
  }

  function downloadAllThemeZip() {
    const blob = buildZipBlob(
      allGlyphs.map((g) => ({
        name: `${g.id}.svg`,
        content: buildRawSvg(g, exportOpts),
      }))
    );
    downloadFile('nestui-full-theme.zip', blob);
  }

  function downloadTrayZip() {
    const items = allGlyphs.filter((g) => trayIds.includes(g.id));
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
    const items = allGlyphs.filter((g) => trayIds.includes(g.id));
    if (!items.length) return;
    downloadFile('nestui-icons.tsx', buildBarrelTsx(items, exportOpts));
  }

  async function copyText(text: string, label: string, glyphId?: string) {
    if (glyphId) trackUsage(glyphId);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel(null), 1600);
    } catch {
      setCopiedLabel('Error');
      setTimeout(() => setCopiedLabel(null), 1600);
    }
  }

  function renderGlyphSvg(item: NestGlyphItem, renderSize: number, useLayerOverrides = false) {
    const duotoneLayer =
      duotone && item.supportsDuotone && item.duotoneContent
        ? `<g fill="${color}" fill-opacity="0.18">${item.duotoneContent}</g>`
        : '';
    const inner = useLayerOverrides
      ? applyLayerColors(item.svgContent, layerColors)
      : item.svgContent;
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
        dangerouslySetInnerHTML={{ __html: `${duotoneLayer}${inner}` }}
      />
    );
  }

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <div className="brand">
            <NestLogo size={30} showWordmark />
            <span className="badge">v0.3 · MIT</span>
          </div>

          <div className="header-actions">
            <nav className="desktop-nav" aria-label="Main navigation">
              <Link className="btn" href="/playground">
                {t.navPlayground}
              </Link>
              <Link className="btn" href="/contribute">
                {t.navContribute}
              </Link>
              <Link className="btn" href="/changelog">
                {t.navChangelog}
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
              onClick={() => setLang((l) => (l === 'en' ? 'tr' : 'en'))}
              title="Switch Language (EN / TR)"
            >
              {lang === 'en' ? 'TR' : 'EN'}
            </button>

            <button
              type="button"
              className="btn"
              onClick={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (lang === 'en' ? 'Light' : 'Açık') : lang === 'en' ? 'Dark' : 'Koyu'}
            </button>

            <button
              type="button"
              className="btn mobile-only"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? t.close : 'Menu'}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-drawer" aria-label="Mobile menu">
            <Link className="btn" href="/playground" onClick={() => setMobileMenuOpen(false)}>
              {t.navPlayground}
            </Link>
            <Link className="btn" href="/contribute" onClick={() => setMobileMenuOpen(false)}>
              {t.navContribute}
            </Link>
            <Link className="btn" href="/changelog" onClick={() => setMobileMenuOpen(false)}>
              {t.navChangelog}
            </Link>
            <a
              className="btn"
              href="https://github.com/emirhnnince/nestui"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
            >
              GitHub →
            </a>
          </nav>
        )}
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-top">
            <div>
              <h1>{t.heroTitle}</h1>
              <p>{t.heroSub}</p>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{iconCount}</strong> {t.statIcons}
              </div>
              <div className="hero-stat">
                <strong>{emojiCount}</strong> {t.statEmojis}
              </div>
              <div className="hero-stat">
                <strong>0</strong> {t.statDeps}
              </div>
            </div>
          </div>
        </section>

        <section className="toolbar" aria-label="Filters and customizer">
          <div className="toolbar-row">
            <div className="search-box">
              <input
                ref={searchRef}
                type="search"
                className="search-input"
                placeholder={t.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t.searchPlaceholder}
              />
              <span className="kbd-hint">⌘K</span>
            </div>

            <div className="pill-group" role="tablist">
              <button
                type="button"
                className={`pill ${quickView === 'all' ? 'active' : ''}`}
                onClick={() => setQuickView('all')}
              >
                {t.all} ({allGlyphs.length})
              </button>
              <button
                type="button"
                className={`pill ${quickView === 'popular' ? 'active' : ''}`}
                onClick={() => setQuickView('popular')}
              >
                {t.popular}
              </button>
              <button
                type="button"
                className={`pill ${quickView === 'favorites' ? 'active' : ''}`}
                onClick={() => setQuickView('favorites')}
              >
                ★ {t.favorites} ({favorites.length})
              </button>
              <button
                type="button"
                className={`pill ${quickView === 'recents' ? 'active' : ''}`}
                onClick={() => setQuickView('recents')}
              >
                {t.recents} ({recents.length})
              </button>
            </div>
          </div>

          <div className="toolbar-row">
            <div className="pill-group" role="tablist">
              {GLYPH_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`pill ${category === cat.id ? 'active' : ''}`}
                  onClick={() => setCategory(cat.id)}
                >
                  {lang === 'en' ? CATEGORY_LABELS_EN[cat.id] || cat.label : cat.label}
                </button>
              ))}
            </div>

            <div className="pill-group">
              <button type="button" className={`pill ${kindFilter === 'all' ? 'active' : ''}`} onClick={() => setKindFilter('all')}>
                {t.kindAll}
              </button>
              <button type="button" className={`pill ${kindFilter === 'icon' ? 'active' : ''}`} onClick={() => setKindFilter('icon')}>
                {t.kindIcon}
              </button>
              <button type="button" className={`pill ${kindFilter === 'emoji' ? 'active' : ''}`} onClick={() => setKindFilter('emoji')}>
                {t.kindEmoji}
              </button>
              <button type="button" className={`pill ${kindFilter === 'animated' ? 'active' : ''}`} onClick={() => setKindFilter('animated')}>
                {t.kindAnimated}
              </button>
            </div>
          </div>

          <div className="customizer">
            <label className="control-item">
              <span>{t.size}: {size}px</span>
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
              <span>{t.stroke}: {strokeWidth}</span>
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
              <input type="checkbox" checked={duotone} onChange={(e) => setDuotone(e.target.checked)} />
              <span>{t.duotone}</span>
            </label>

            <label className="control-item" style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={a11y} onChange={(e) => setA11y(e.target.checked)} />
              <span>{t.a11y}</span>
            </label>

            <div className="control-item">
              <span>{t.color}:</span>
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
                    aria-label={`Color ${preset}`}
                  />
                ))}
                <input
                  type="color"
                  value={color === 'currentColor' ? '#38bdf8' : color}
                  onChange={(e) => setColor(e.target.value)}
                  style={{ width: 24, height: 24, border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 }}
                  aria-label="Custom color"
                />
                {color !== 'currentColor' && !PRESET_COLORS.includes(color) && !customColors.includes(color) && (
                  <button
                    type="button"
                    className="btn"
                    style={{ height: 24, padding: '0 8px', fontSize: 11 }}
                    onClick={() => saveColorToPalette(color)}
                  >
                    {t.savePalette}
                  </button>
                )}
              </div>
            </div>

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn" style={{ height: 28, fontSize: 12 }} onClick={() => fileInputRef.current?.click()}>
                {t.importSvg}
              </button>
              <button type="button" className="btn" style={{ height: 28, fontSize: 12 }} onClick={downloadAllThemeZip}>
                {t.downloadAllZip}
              </button>
              <button
                type="button"
                className="btn"
                style={{ height: 28, fontSize: 12 }}
                onClick={() => copyText(window.location.href, 'share-url')}
              >
                {copiedLabel === 'share-url' ? t.linkCopied : t.shareSettings}
              </button>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".svg"
            multiple
            hidden
            onChange={(e) => importSvgFiles(e.target.files)}
          />
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              importSvgFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: `1px dashed ${dragActive ? 'var(--accent)' : 'var(--border)'}`,
              background: dragActive ? 'var(--accent-soft)' : 'transparent',
              fontSize: 12,
              color: 'var(--text-subtle)',
              textAlign: 'center',
              cursor: 'pointer',
            }}
          >
            {t.dropHint}
          </div>
        </section>

        {filteredGlyphs.length === 0 ? (
          <div className="empty-state">
            <p>{t.emptySearch}</p>
          </div>
        ) : (
          <section className="glyph-grid" aria-label="Icon and emoji grid">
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
                      title={t.favorites}
                      onClick={() => toggleFavorite(item.id)}
                    >
                      ★
                    </button>
                    <button
                      type="button"
                      className={`mini-btn ${inTray ? 'active' : ''}`}
                      title="Add to collection"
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

        <section className="docs">
          <h2>{t.packsTitle}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16 }}>{t.packsSub}</p>
          <div className="docs-grid">
            {STARTER_PACKS.map((pack) => (
              <article key={pack.id} className="doc-card">
                <h3>{lang === 'en' ? pack.nameEn : pack.nameTr}</h3>
                <p>{lang === 'en' ? pack.descEn : pack.descTr}</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                  <button type="button" className="btn btn-primary" onClick={() => downloadPackZip(pack)}>
                    .ZIP ({pack.glyphIds.length})
                  </button>
                  <button type="button" className="btn" onClick={() => downloadPackTsx(pack)}>
                    .TSX
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="kullanim" className="docs">
          <h2>CLI, CDN &amp; Tailwind Integration</h2>
          <div className="docs-grid">
            <article className="doc-card">
              <h3>1. CLI</h3>
              <pre className="code-block">
{`npx nestui list
npx nestui add terminal --dir src/components/icons`}
              </pre>
            </article>

            <article className="doc-card">
              <h3>2. Raw SVG CDN &amp; Manifest</h3>
              <pre className="code-block">
{`![Ship](https://nestui.emirhnnince.dev/api/svg/emoji-ship?size=24)
GET https://nestui.emirhnnince.dev/api/manifest.json`}
              </pre>
            </article>

            <article className="doc-card">
              <h3>3. Tailwind CSS Plugin</h3>
              <pre className="code-block">{TAILWIND_PLUGIN_SNIPPET}</pre>
            </article>
          </div>
        </section>
      </main>

      <footer className="container footer">
        <span>{t.footerText}</span>
        <span>
          <a href="https://emirhnnince.dev" target="_blank" rel="noopener noreferrer">
            emirhnnince.dev
          </a>
        </span>
      </footer>

      {trayIds.length > 0 && (
        <div className="tray-bar" role="region" aria-label="Selected collection">
          <span style={{ fontSize: 13, fontWeight: 600 }}>
            {trayIds.length} {t.selectedItems}
          </span>
          <button type="button" className="btn btn-primary" onClick={downloadTrayZip}>
            .ZIP
          </button>
          <button type="button" className="btn" onClick={downloadTrayBarrel}>
            icons.tsx
          </button>
          <button type="button" className="btn" onClick={() => setTrayIds([])}>
            {t.clear}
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
                  <code>{selected.shortcode}</code>
                  {byteStats && (
                    <span>
                      {' '}
                      · {byteStats.bytes} B (~{byteStats.estimatedGzip} B gzip)
                    </span>
                  )}
                </p>
              </div>
              <button type="button" className="btn" onClick={() => setSelected(null)}>
                {t.close}
              </button>
            </div>

            <div className="modal-stage">
              <div className="stage-box">{renderGlyphSvg(selected, Math.max(size, 40), true)}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, flex: 1 }}>
                <div>
                  <strong>Tags:</strong> {selected.tags.join(', ')}
                </div>
                {selectedLayers.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{t.layerColors}:</strong>
                    {selectedLayers.map((layer) => (
                      <input
                        key={layer.index}
                        type="color"
                        value={layer.currentColor.startsWith('#') ? layer.currentColor : '#38bdf8'}
                        title={`${layer.tag} #${layer.index + 1}`}
                        onChange={(e) =>
                          setLayerColors((prev) => ({ ...prev, [layer.index]: e.target.value }))
                        }
                        style={{ width: 22, height: 22, border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 }}
                      />
                    ))}
                    {Object.keys(layerColors).length > 0 && (
                      <button
                        type="button"
                        className="btn"
                        style={{ height: 24, padding: '0 8px', fontSize: 11 }}
                        onClick={() => setLayerColors({})}
                      >
                        {t.resetLayers}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="preview-strip" aria-label="Live component preview">
              <button type="button" className="btn btn-primary">
                {renderGlyphSvg(selected, 16, true)}
                <span>Deploy</span>
              </button>
              <span className="preview-badge">
                {renderGlyphSvg(selected, 14, true)}
                <span>v0.3.0 Ready</span>
              </span>
              <span className="preview-terminal">
                {renderGlyphSvg(selected, 14, true)}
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
                {copiedLabel === 'code' ? t.copied : t.copyCode}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => copyText(buildFigmaSvg(selected, exportOpts), 'figma', selected.id)}
              >
                {copiedLabel === 'figma' ? t.figmaCopied : t.copyFigma}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => downloadFile(`${selected.id}.svg`, buildRawSvg(selected, exportOpts), 'image/svg+xml')}
              >
                .SVG
              </button>
              <select
                value={rasterScale}
                onChange={(e) => setRasterScale(Number(e.target.value) as 24 | 48 | 96 | 128)}
                style={{
                  height: 34,
                  padding: '0 8px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                  color: 'var(--text)',
                  fontSize: 12,
                }}
                aria-label="Raster size"
              >
                <option value={24}>1x (24px)</option>
                <option value={48}>2x (48px)</option>
                <option value={96}>4x (96px)</option>
                <option value={128}>128px</option>
              </select>
              <button
                type="button"
                className="btn"
                onClick={() => downloadRasterIcon(buildRawSvg(selected, exportOpts), selected.id, 'png', rasterScale)}
              >
                .PNG
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => downloadRasterIcon(buildRawSvg(selected, exportOpts), selected.id, 'webp', rasterScale)}
              >
                .WebP
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => downloadRasterIcon(buildRawSvg(selected, exportOpts), selected.id, 'ico', 64)}
              >
                .ICO
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
