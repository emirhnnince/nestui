/** CDN & Raw SVG endpoint for Markdown READMEs, badges, and CSS masks. */
import { NextResponse } from 'next/server';
import { NEST_GLYPHS } from '@/data/glyphs';
import { buildRawSvg } from '@/lib/export';

export async function GET(
  request: Request,
  context: { params: { id: string } }
) {
  const id = context.params.id.replace(/\.svg$/i, '');
  const glyph = NEST_GLYPHS.find((g) => g.id === id);

  if (!glyph) {
    return NextResponse.json({ error: 'Glyph not found' }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const size = Math.min(256, Math.max(12, Number(searchParams.get('size')) || 24));
  const strokeWidth = Math.min(4, Math.max(0.5, Number(searchParams.get('stroke')) || 1.75));
  const color = searchParams.get('color') || 'currentColor';
  const duotone = searchParams.get('duotone') === '1' || searchParams.get('duotone') === 'true';

  const svg = buildRawSvg(glyph, { size, strokeWidth, color, duotone });

  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
