/** Usage stats API for tracking popular NestUI glyphs (Supabase REST when configured, in-memory fallback otherwise). */
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { NEST_GLYPHS } from '@/data/glyphs';

const memoryCounts = new Map<string, number>([
  ['terminal', 42],
  ['emoji-ship', 38],
  ['ai-spark', 31],
  ['git-branch', 27],
  ['emoji-lgtm', 24],
  ['status-shield', 19],
]);

export async function GET() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && supabaseKey) {
    try {
      const res = await fetch(
        `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/nestui_stats?select=glyph_id,count&order=count.desc&limit=20`,
        {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
          cache: 'no-store',
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as { glyph_id: string; count: number }[];
        return NextResponse.json({ source: 'supabase', stats: rows });
      }
    } catch {}
  }

  const stats = Array.from(memoryCounts.entries())
    .map(([glyph_id, count]) => ({ glyph_id, count }))
    .sort((a, b) => b.count - a.count);

  return NextResponse.json({ source: 'memory', stats });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { id?: string };
  const id = typeof body.id === 'string' ? body.id.trim() : '';

  if (!id || !NEST_GLYPHS.some((g) => g.id === id)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  memoryCounts.set(id, (memoryCounts.get(id) || 0) + 1);

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && supabaseKey) {
    try {
      await fetch(`${supabaseUrl.replace(/\/+$/, '')}/rest/v1/rpc/increment_nestui_stat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify({ target_id: id }),
      });
    } catch {}
  }

  return NextResponse.json({ ok: true, id, count: memoryCounts.get(id) });
}
