/** Public JSON manifest endpoint for Raycast, VS Code extensions, and CLI tools. */
import { NextResponse } from 'next/server';
import { GLYPH_CATEGORIES, NEST_GLYPHS } from '@/data/glyphs';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://nestui.emirhnnince.dev';

export async function GET() {
  return NextResponse.json(
    {
      name: 'NestUI',
      version: '0.2.0',
      license: 'MIT',
      total: NEST_GLYPHS.length,
      categories: GLYPH_CATEGORIES,
      glyphs: NEST_GLYPHS.map((g) => ({
        id: g.id,
        name: g.name,
        shortcode: g.shortcode,
        kind: g.kind,
        category: g.category,
        tags: g.tags,
        description: g.description,
        svgUrl: `${SITE_URL}/api/svg/${g.id}`,
      })),
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}
