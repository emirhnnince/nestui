'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { NEST_GLYPHS } from '@/data/glyphs';
import { buildRawSvg, buildReactSnippet } from '@/lib/export';
import { scoreGlyphMatch } from '@/lib/search';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo(() => {
    if (!query.trim()) return NEST_GLYPHS.slice(0, 10);
    return NEST_GLYPHS.map((g) => ({ item: g, score: scoreGlyphMatch(g, query) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((x) => x.item);
  }, [query]);

  async function copyItem(idx: number, asReact: boolean) {
    const item = results[idx];
    if (!item) return;
    const opts = { size: 24, strokeWidth: 1.75, color: 'currentColor' };
    const text = asReact ? buildReactSnippet(item, opts) : buildRawSvg(item, opts);
    await navigator.clipboard.writeText(text).catch(() => {});
    setToast(`${item.name} (${asReact ? 'React' : 'SVG'}) copied ✓`);
    setOpen(false);
    setTimeout(() => setToast(null), 1800);
  }

  return (
    <>
      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label="Command Palette">
          <div className="modal" style={{ maxWidth: 560, padding: 16, gap: 12 }} onClick={(e) => e.stopPropagation()}>
            <input
              ref={inputRef}
              type="search"
              className="search-input"
              placeholder="Search any icon or emoji... (Enter = SVG, Shift+Enter = React)"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActiveIndex((i) => Math.min(results.length - 1, i + 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActiveIndex((i) => Math.max(0, i - 1));
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  copyItem(activeIndex, e.shiftKey);
                }
              }}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 320, overflowY: 'auto' }}>
              {results.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  No matching glyphs.
                </div>
              ) : (
                results.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    className="btn"
                    style={{
                      justifyContent: 'space-between',
                      height: 42,
                      borderColor: idx === activeIndex ? 'var(--accent)' : 'var(--border)',
                      background: idx === activeIndex ? 'var(--accent-soft)' : 'var(--bg)',
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={(e) => copyItem(idx, e.shiftKey)}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <svg
                        width={20}
                        height={20}
                        viewBox={item.viewBox}
                        fill="none"
                        stroke={item.supportsStroke ? 'currentColor' : undefined}
                        strokeWidth={item.supportsStroke ? 1.75 : undefined}
                        strokeLinecap={item.supportsStroke ? 'round' : undefined}
                        strokeLinejoin={item.supportsStroke ? 'round' : undefined}
                        aria-hidden="true"
                        dangerouslySetInnerHTML={{ __html: item.svgContent }}
                      />
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{item.name}</span>
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-subtle)' }}>
                      {item.shortcode}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          style={{
            position: 'fixed',
            top: 72,
            right: 20,
            zIndex: 60,
            padding: '8px 14px',
            borderRadius: 8,
            background: 'var(--accent)',
            color: '#09090b',
            fontWeight: 600,
            fontSize: 13,
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          }}
        >
          {toast}
        </div>
      )}
    </>
  );
}
