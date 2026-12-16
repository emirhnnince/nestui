'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

type TargetFormat = 'react' | 'vue' | 'svg';

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 2L2 7l10 5 10-5-10-5z"/>
  <path d="M2 17l10 5 10-5"/>
</svg>`;

function toCamelCaseAttr(attr: string): string {
  return attr.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
}

export default function PlaygroundPage() {
  const [rawSvg, setRawSvg] = useState(SAMPLE_SVG);
  const [componentName, setComponentName] = useState('CustomNestIcon');
  const [format, setFormat] = useState<TargetFormat>('react');
  const [copied, setCopied] = useState(false);

  const converted = useMemo(() => {
    const cleaned = rawSvg
      .replace(/<\?xml[\s\S]*?\?>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const innerMatch = cleaned.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
    const viewBoxMatch = cleaned.match(/viewBox=["']([^"']+)["']/i);
    const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 24 24';
    const inner = innerMatch ? innerMatch[1].trim() : cleaned;

    if (format === 'svg') {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">\n  ${inner}\n</svg>`;
    }

    if (format === 'vue') {
      return `<script setup lang="ts">\nwithDefaults(defineProps<{ size?: number }>(), { size: 24 });\n</script>\n\n<template>\n  <svg :width="size" :height="size" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">\n    ${inner}\n  </svg>\n</template>`;
    }

    const jsxInner = inner.replace(
      /\b(stroke-width|stroke-linecap|stroke-linejoin|fill-rule|clip-rule|fill-opacity|stroke-opacity|stroke-dasharray)=/gi,
      (_, attr: string) => `${toCamelCaseAttr(attr)}=`
    );

    const safeName = componentName.replace(/[^a-zA-Z0-9_]/g, '') || 'CustomNestIcon';
    return `export function ${safeName}({ size = 24, color = 'currentColor', strokeWidth = 1.75 }) {\n  return (\n    <svg\n      width={size}\n      height={size}\n      viewBox="${viewBox}"\n      fill="none"\n      stroke={color}\n      strokeWidth={strokeWidth}\n      strokeLinecap="round"\n      strokeLinejoin="round"\n      aria-hidden="true"\n    >\n      ${jsxInner}\n    </svg>\n  );\n}`;
  }, [rawSvg, componentName, format]);

  async function handleCopy() {
    await navigator.clipboard.writeText(converted).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main className="container" style={{ paddingTop: 36, paddingBottom: 60 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>SVG → JSX / Vue Dönüştürücü</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            Ham SVG kodunu yapıştır; NestUI standardında temizlenmiş React, Vue veya optimize SVG çıktısı al.
          </p>
        </div>
        <Link className="btn" href="/">
          ← Stüdyoya Dön
        </Link>
      </div>

      <div className="docs-grid">
        <div className="doc-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Ham SVG Girişi</h3>
            <input
              type="text"
              className="search-input"
              style={{ width: 190, height: 32, fontSize: 12 }}
              value={componentName}
              onChange={(e) => setComponentName(e.target.value)}
              placeholder="Bileşen adı"
              aria-label="Bileşen adı"
            />
          </div>
          <textarea
            value={rawSvg}
            onChange={(e) => setRawSvg(e.target.value)}
            rows={13}
            style={{
              width: '100%',
              padding: 12,
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--bg)',
              color: 'var(--text)',
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              resize: 'vertical',
            }}
          />
        </div>

        <div className="doc-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div className="pill-group">
              <button type="button" className={`pill ${format === 'react' ? 'active' : ''}`} onClick={() => setFormat('react')}>
                React / TSX
              </button>
              <button type="button" className={`pill ${format === 'vue' ? 'active' : ''}`} onClick={() => setFormat('vue')}>
                Vue 3
              </button>
              <button type="button" className={`pill ${format === 'svg' ? 'active' : ''}`} onClick={() => setFormat('svg')}>
                Temiz SVG
              </button>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleCopy}>
              {copied ? 'Kopyalandı ✓' : 'Kodu Kopyala'}
            </button>
          </div>
          <pre className="code-block" style={{ minHeight: 250 }}>{converted}</pre>
        </div>
      </div>
    </main>
  );
}
