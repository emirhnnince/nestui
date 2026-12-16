/** Custom NestUI Origami "N" brand mark with crisp white "UI" label underneath. */
import React from 'react';

export interface NestLogoProps {
  size?: number;
  showWordmark?: boolean;
}

export function NestLogo({ size = 32, showWordmark = false }: NestLogoProps) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nest-origami-left" x1="9.5" y1="7" x2="14.5" y2="26.5" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id="nest-origami-diag" x1="10" y1="8" x2="30" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id="nest-origami-right" x1="25.5" y1="7" x2="30.5" y2="26.5" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
        </defs>

        <rect x="1" y="1" width="38" height="38" rx="9" fill="#141418" stroke="#27272A" strokeWidth="1.2" />

        {/* Origami N */}
        <polygon points="9.5,26.5 9.5,10 14.5,7.2 14.5,23.7" fill="url(#nest-origami-left)" />
        <polygon points="25.5,26.5 25.5,10 30.5,7.2 30.5,23.7" fill="url(#nest-origami-right)" />
        <polygon points="9.5,10 14.5,7.2 30.5,23.7 25.5,26.5" fill="url(#nest-origami-diag)" />
        <polygon points="14.5,7.2 20.5,13.4 16.2,17.2 9.5,10" fill="#E0F2FE" fillOpacity="0.32" />

        {/* Small crisp white UI label underneath */}
        <path
          d="M16 29.5V32.4C16 33.4 16.7 34.1 17.7 34.1C18.7 34.1 19.4 33.4 19.4 32.4V29.5"
          stroke="#FAFAFA"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <path d="M22.5 29.5V34.1" stroke="#FAFAFA" strokeWidth="1.55" strokeLinecap="round" />
      </svg>
      {showWordmark && (
        <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: '-0.03em' }}>
          NestUI
        </span>
      )}
    </span>
  );
}
