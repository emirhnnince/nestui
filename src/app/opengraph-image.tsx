/** Generates a 1200x630 OpenGraph social preview image for NestUI. */
import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'NestUI — Yazılımcılar İçin Açık Kaynak Emoji & İkon Kütüphanesi';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: 'linear-gradient(135deg, #09090b 0%, #111827 60%, #0f172a 100%)',
          color: '#f8fafc',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: '#38bdf8',
              color: '#09090b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: 800,
            }}
          >
            N
          </div>
          <span style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            NestUI
          </span>
          <span
            style={{
              marginLeft: '12px',
              padding: '6px 14px',
              borderRadius: '999px',
              background: 'rgba(56, 189, 248, 0.14)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              color: '#7dd3fc',
              fontSize: '18px',
            }}
          >
            Open Source · MIT
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '920px' }}>
          <div style={{ fontSize: '62px', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
            Yazılımcılar için özel emoji &amp; ikon kütüphanesi.
          </div>
          <div style={{ fontSize: '26px', color: '#94a3b8', lineHeight: 1.4 }}>
            Sıfır bağımlılık · Tek tıkla SVG, React/JSX ve CSS kopyalama · DevTool &amp; Git &amp; AI setleri
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748b', fontSize: '20px' }}>
          <span>emirhnnince.dev</span>
          <span>TypeScript · React · SVG</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
