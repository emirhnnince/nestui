/** Generates a 1200x630 OpenGraph social preview image with the NestUI brand logo. */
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <svg width="56" height="56" viewBox="0 0 36 36" fill="none">
            <defs>
              <linearGradient id="og-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#6366F1" />
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="32" height="32" rx="9" fill="url(#og-grad)" />
            <path d="M11 24.5V11.5L18 19.5L25 11.5V24.5" stroke="#09090B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="18" cy="24.5" r="2.2" fill="#09090B" />
          </svg>
          <span style={{ fontSize: '32px', fontWeight: 800, letterSpacing: '-0.03em' }}>
            NestUI
          </span>
          <span
            style={{
              marginLeft: '10px',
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
            Sıfır bağımlılık · Tek tıkla SVG, React/JSX, Vue ve CSS · Mobil &amp; Masaüstü Uyumlu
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
