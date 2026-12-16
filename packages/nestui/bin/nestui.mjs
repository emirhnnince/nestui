#!/usr/bin/env node
/** NestUI CLI: npx nestui list | npx nestui add <id> [--dir src/components/icons] */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MANIFEST_URL = process.env.NESTUI_MANIFEST_URL || 'https://nestui.emirhnnince.dev/api/manifest.json';
const SVG_BASE = process.env.NESTUI_SVG_URL || 'https://nestui.emirhnnince.dev/api/svg';

const [, , cmd, arg, ...rest] = process.argv;

function getFlag(flag, fallback) {
  const idx = rest.indexOf(flag);
  return idx !== -1 && rest[idx + 1] ? rest[idx + 1] : fallback;
}

if (!cmd || cmd === 'help' || cmd === '--help') {
  console.log('Kullanım:\n  npx nestui list\n  npx nestui add <id> [--dir src/components/icons]');
  process.exit(0);
}

if (cmd === 'list') {
  const res = await fetch(MANIFEST_URL);
  const data = await res.json();
  for (const item of data.glyphs || []) {
    console.log(`${item.id.padEnd(18)} ${item.name.padEnd(20)} ${item.shortcode}`);
  }
  process.exit(0);
}

if (cmd === 'add') {
  if (!arg) {
    console.error('Hata: İkon ID belirtmelisin. Örn: npx nestui add terminal');
    process.exit(1);
  }
  const res = await fetch(`${SVG_BASE}/${encodeURIComponent(arg)}`);
  if (!res.ok) {
    console.error(`İkon bulunamadı: ${arg}`);
    process.exit(1);
  }
  const svg = await res.text();
  const dir = getFlag('--dir', 'src/components/icons');
  mkdirSync(dir, { recursive: true });
  const fileName = `${arg}.svg`;
  const target = join(dir, fileName);
  writeFileSync(target, svg, 'utf8');
  console.log(`Eklendi: ${target}`);
  process.exit(0);
}

console.error(`Bilinmeyen komut: ${cmd}`);
process.exit(1);
