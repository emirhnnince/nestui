/** Automated SVG & catalog validation tests for NestUI. */
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const full = readFileSync(new URL('../src/data/glyphs.ts', import.meta.url), 'utf8');
const raw = full.slice(full.indexOf('export const NEST_GLYPHS'));

// Extract all id and shortcode values
const ids = [...raw.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]);
const shortcodes = [...raw.matchAll(/shortcode:\s*'([^']+)'/g)].map((m) => m[1]);
const viewBoxes = [...raw.matchAll(/viewBox:\s*'([^']+)'/g)].map((m) => m[1]);
const svgContents = [...raw.matchAll(/svgContent:\s*`([^`]+)`/g)].map((m) => m[1]);

assert.ok(ids.length >= 80, `Expected at least 80 glyphs, found ${ids.length}`);
assert.equal(new Set(ids).size, ids.length, 'Duplicate glyph IDs found');
assert.equal(new Set(shortcodes).size, shortcodes.length, 'Duplicate shortcodes found');
assert.equal(viewBoxes.length, ids.length, 'Every glyph must define a viewBox');
assert.equal(svgContents.length, ids.length, 'Every glyph must define svgContent');

for (let i = 0; i < svgContents.length; i++) {
  const svg = svgContents[i];
  assert.ok(svg.includes('<'), `Glyph ${ids[i]} has invalid svgContent`);
  assert.ok(!/<script/i.test(svg), `Glyph ${ids[i]} contains forbidden <script> tag`);
}

console.log(`✓ NestUI SVG validation passed (${ids.length} unique glyphs verified)`);
