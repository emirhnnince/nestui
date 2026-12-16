/** Generates a 1200x630 OpenGraph social preview image with the Origami N + UI NestUI logo. */
import { ImageResponse } from 'next/og';
import { NEST_GLYPHS } from '@/data/glyphs';

export const runtime = 'edge';
export const alt = 'NestUI — Open-Source Emoji & Icon Library for Developers';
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
          <svg width="60" height="60" viewBox="0 0 40 40" fill="none">
            <defs>
              <linearGradient id="og-left" x1="9.5" y1="7" x2="14.5" y2="26.5" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#7DD3FC" />
                <stop offset="100%" stopColor="#0284C7" />
              </linearGradient>
              <linearGradient id="og-diag" x1="10" y1="8" x2="30" y2="26" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#6366F1" />
              </linearGradient>
              <linearGradient id="og-right" x1="25.5" y1="7" x2="30.5" y2="26.5" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#4F46E5" />
              </linearGradient>
            </defs>
            <rect x="1" y="1" width="38" height="38" rx="9" fill="#141418" stroke="#27272A" strokeWidth="1.2" />
            <polygon points="9.5,26.5 9.5,10 14.5,7.2 14.5,23.7" fill="url(#og-left)" />
            <polygon points="25.5,26.5 25.5,10 30.5,7.2 30.5,23.7" fill="url(#og-right)" />
            <polygon points="9.5,10 14.5,7.2 30.5,23.7 25.5,26.5" fill="url(#og-diag)" />
            <polygon points="14.5,7.2 20.5,13.4 16.2,17.2 9.5,10" fill="#E0F2FE" fillOpacity="0.32" />
            <path d="M16 29.5V32.4C16 33.4 16.7 34.1 17.7 34.1C18.7 34.1 19.4 33.4 19.4 32.4V29.5" stroke="#FAFAFA" strokeWidth="1.55" strokeLinecap="round" />
            <path d="M22.5 29.5V34.1" stroke="#FAFAFA" strokeWidth="1.55" strokeLinecap="round" />
          </svg>
          <span style={{ fontSize: '34px', fontWeight: 800, letterSpacing: '-0.03em' }}>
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
            Custom emoji &amp; icon library built for developers.
          </div>
          <div style={{ fontSize: '26px', color: '#94a3b8', lineHeight: 1.4 }}>
            Zero-dependency · {NEST_GLYPHS.length}+ Icons &amp; Dev Emojis · SVG, React, Vue, Svelte, PNG &amp; Figma
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748b', fontSize: '20px' }}>
          <span>nestui.emirhnnince.dev</span>
          <span>TypeScript · React · SVG</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
