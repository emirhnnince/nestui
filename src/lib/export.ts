/** Export utilities for generating SVG, React/JSX, and CSS Data URI snippets from NestUI glyphs. */
import type { NestGlyphItem } from '@/data/glyphs';

export interface ExportOptions {
  size: number;
  strokeWidth: number;
  color: string;
}

export function buildRawSvg(glyph: NestGlyphItem, opts: ExportOptions): string {
  const { size, strokeWidth, color } = opts;
  if (glyph.supportsStroke) {
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${glyph.viewBox}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">`,
      `  ${glyph.svgContent}`,
      `</svg>`,
    ].join('\n');
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${glyph.viewBox}" fill="none">`,
    `  ${glyph.svgContent}`,
    `</svg>`,
  ].join('\n');
}

export function buildReactSnippet(glyph: NestGlyphItem, opts: ExportOptions): string {
  const { size, strokeWidth, color } = opts;
  if (glyph.supportsStroke) {
    return `export function ${glyph.name}({ size = ${size}, color = '${color}', strokeWidth = ${strokeWidth} }) {\n  return (\n    <svg\n      width={size}\n      height={size}\n      viewBox="${glyph.viewBox}"\n      fill="none"\n      stroke={color}\n      strokeWidth={strokeWidth}\n      strokeLinecap="round"\n      strokeLinejoin="round"\n      aria-hidden="true"\n    >\n      ${glyph.svgContent}\n    </svg>\n  );\n}`;
  }

  return `export function ${glyph.name}({ size = ${size} }) {\n  return (\n    <svg\n      width={size}\n      height={size}\n      viewBox="${glyph.viewBox}"\n      fill="none"\n      aria-hidden="true"\n    >\n      ${glyph.svgContent}\n    </svg>\n  );\n}`;
}

export function buildCssDataUri(glyph: NestGlyphItem, opts: ExportOptions): string {
  const svg = buildRawSvg(glyph, opts).replace(/\s+/g, ' ').trim();
  const encoded = encodeURIComponent(svg);
  return `background-image: url("data:image/svg+xml,${encoded}");`;
}
