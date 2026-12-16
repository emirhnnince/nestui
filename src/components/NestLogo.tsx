/** Custom NestUI geometric brand mark: developer brackets + nested node forming an "N". */
import React from 'react';

export interface NestLogoProps {
  size?: number;
  showWordmark?: boolean;
}

export function NestLogo({ size = 30, showWordmark = false }: NestLogoProps) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nestui-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="32" height="32" rx="9" fill="url(#nestui-grad)" />
        <path
          d="M11 24.5V11.5L18 19.5L25 11.5V24.5"
          stroke="#09090B"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="24.5" r="2.2" fill="#09090B" />
      </svg>
      {showWordmark && (
        <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: '-0.03em' }}>
          NestUI
        </span>
      )}
    </span>
  );
}
