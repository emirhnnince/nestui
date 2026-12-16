/** Zero-dependency React component for rendering any NestUI glyph by id. */
import React from 'react';
import { NEST_GLYPHS, type NestGlyphItem } from '@/data/glyphs';

export interface NestGlyphProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

const GLYPH_MAP = new Map<string, NestGlyphItem>(
  NEST_GLYPHS.map((item) => [item.id, item])
);

export function NestGlyph({
  name,
  size = 24,
  color = 'currentColor',
  strokeWidth = 1.75,
  ...rest
}: NestGlyphProps) {
  const glyph = GLYPH_MAP.get(name);
  if (!glyph) return null;

  if (glyph.supportsStroke) {
    return (
      <svg
        width={size}
        height={size}
        viewBox={glyph.viewBox}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...rest}
        dangerouslySetInnerHTML={{ __html: glyph.svgContent }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={glyph.viewBox}
      fill="none"
      aria-hidden="true"
      {...rest}
      dangerouslySetInnerHTML={{ __html: glyph.svgContent }}
    />
  );
}
