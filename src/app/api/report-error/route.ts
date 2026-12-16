/** Server-side proxy to forward critical runtime errors to Agent Hub /errors without exposing tokens. */
import { NextResponse } from 'next/server';
import { reportHubError } from '@/lib/hub-errors';

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      message?: string;
      stack?: string;
      source?: string;
    };

    if (!body.message || typeof body.message !== 'string') {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await reportHubError({
      message: body.message,
      source: body.source || 'nestui-client',
      severity: 'error',
      stack: typeof body.stack === 'string' ? body.stack : undefined,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
