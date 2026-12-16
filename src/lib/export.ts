/** Export utilities for SVG, React/JSX, Vue 3, Svelte, Astro, SolidJS, CSS Data URI, Figma SVG, a11y, and layer colors. */
import type { NestGlyphItem } from '@/data/glyphs';

export interface ExportOptions {
  size: number;
  strokeWidth: number;
  color: string;
  duotone?: boolean;
  secondaryColor?: string;
  secondaryOpacity?: number;
  a11y?: boolean;
  layerColors?: Record<number, string>;
}

export function applyLayerColors(svgContent: string, layerColors?: Record<number, string>): string {
  if (!layerColors || Object.keys(layerColors).length === 0) return svgContent;
  let index = 0;
  return svgContent.replace(/<(path|circle|rect|ellipse|polygon)\b([^>]*)>/gi, (full, tag: string, attrs: string) => {
    const custom = layerColors[index++];
    if (!custom) return full;
    if (/fill="/i.test(attrs) && !/fill="none"/i.test(attrs)) {
      return `<${tag}${attrs.replace(/fill="[^"]*"/i, `fill="${custom}"`)}>`;
    }
    if (/stroke="/i.test(attrs)) {
      return `<${tag}${attrs.replace(/stroke="[^"]*"/i, `stroke="${custom}"`)}>`;
    }
    return `<${tag}${attrs} stroke="${custom}">`;
  });
}

function getInnerMarkup(glyph: NestGlyphItem, opts: ExportOptions): string {
  const titleTag = opts.a11y ? `<title>${glyph.name}</title>` : '';
  const duotoneLayer =
    opts.duotone && glyph.supportsDuotone && glyph.duotoneContent
      ? `<g fill="${opts.secondaryColor || opts.color}" fill-opacity="${opts.secondaryOpacity ?? 0.18}">${glyph.duotoneContent}</g>`
      : '';
  const coloredContent = applyLayerColors(glyph.svgContent, opts.layerColors);
  return `${titleTag}${duotoneLayer}${coloredContent}`;
}

export function buildRawSvg(glyph: NestGlyphItem, opts: ExportOptions): string {
  const { size, strokeWidth, color, a11y } = opts;
  const inner = getInnerMarkup(glyph, opts);
  const a11yAttr = a11y ? ` role="img" aria-label="${glyph.name}"` : ' aria-hidden="true"';
  if (glyph.supportsStroke) {
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${glyph.viewBox}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${a11yAttr}>`,
      `  ${inner}`,
      `</svg>`,
    ].join('\n');
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${glyph.viewBox}" fill="none"${a11yAttr}>`,
    `  ${inner}`,
    `</svg>`,
  ].join('\n');
}

export function buildFigmaSvg(glyph: NestGlyphItem, opts: ExportOptions): string {
  const figmaColor = opts.color === 'currentColor' ? '#09090B' : opts.color;
  return buildRawSvg(glyph, { ...opts, color: figmaColor });
}

export function buildReactSnippet(glyph: NestGlyphItem, opts: ExportOptions): string {
  const { size, strokeWidth, color, a11y } = opts;
  const inner = getInnerMarkup(glyph, opts);
  const a11yProps = a11y ? `role="img"\n      aria-label="${glyph.name}"` : `aria-hidden="true"`;
  if (glyph.supportsStroke) {
    return `export function ${glyph.name}({ size = ${size}, color = '${color}', strokeWidth = ${strokeWidth} }) {\n  return (\n    <svg\n      width={size}\n      height={size}\n      viewBox="${glyph.viewBox}"\n      fill="none"\n      stroke={color}\n      strokeWidth={strokeWidth}\n      strokeLinecap="round"\n      strokeLinejoin="round"\n      ${a11yProps}\n    >\n      ${inner}\n    </svg>\n  );\n}`;
  }

  return `export function ${glyph.name}({ size = ${size} }) {\n  return (\n    <svg\n      width={size}\n      height={size}\n      viewBox="${glyph.viewBox}"\n      fill="none"\n      ${a11yProps}\n    >\n      ${inner}\n    </svg>\n  );\n}`;
}

export function buildVueSnippet(glyph: NestGlyphItem, opts: ExportOptions): string {
  const svg = buildRawSvg(glyph, opts).replace(
    `width="${opts.size}" height="${opts.size}"`,
    `:width="size" :height="size"`
  );
  return `<script setup lang="ts">\nwithDefaults(defineProps<{ size?: number }>(), { size: ${opts.size} });\n</script>\n\n<template>\n  ${svg}\n</template>`;
}

export function buildSvelteSnippet(glyph: NestGlyphItem, opts: ExportOptions): string {
  const svg = buildRawSvg(glyph, opts).replace(
    `width="${opts.size}" height="${opts.size}"`,
    `width={size} height={size}`
  );
  return `<script lang="ts">\n  export let size = ${opts.size};\n</script>\n\n${svg}`;
}

export function buildAstroSnippet(glyph: NestGlyphItem, opts: ExportOptions): string {
  const svg = buildRawSvg(glyph, opts).replace(
    `width="${opts.size}" height="${opts.size}"`,
    `width={size} height={size}`
  );
  return `---\nconst { size = ${opts.size} } = Astro.props;\n---\n${svg}`;
}

export function buildSolidSnippet(glyph: NestGlyphItem, opts: ExportOptions): string {
  const svg = buildRawSvg(glyph, opts).replace(
    `width="${opts.size}" height="${opts.size}"`,
    `width={props.size ?? ${opts.size}} height={props.size ?? ${opts.size}}`
  );
  return `export function ${glyph.name}(props: { size?: number }) {\n  return (\n    ${svg}\n  );\n}`;
}

export function buildCssDataUri(glyph: NestGlyphItem, opts: ExportOptions): string {
  const cssColor = opts.color === 'currentColor' ? '#38bdf8' : opts.color;
  const svg = buildRawSvg(glyph, { ...opts, color: cssColor }).replace(/\s+/g, ' ').trim();
  const encoded = encodeURIComponent(svg);
  return `background-image: url("data:image/svg+xml,${encoded}");`;
}

export function buildBarrelTsx(glyphs: NestGlyphItem[], opts: ExportOptions): string {
  const header = `// NestUI — Selected Icons (${glyphs.length})\nimport React from 'react';\n\n`;
  return header + glyphs.map((g) => buildReactSnippet(g, opts)).join('\n\n');
}

export function getSvgByteStats(svg: string): { bytes: number; estimatedGzip: number } {
  const bytes = new TextEncoder().encode(svg).length;
  const estimatedGzip = Math.max(85, Math.round(bytes * 0.56));
  return { bytes, estimatedGzip };
}
