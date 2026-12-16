/** Healthcheck API endpoint with Mini-Sentry error reporting. */
import { NextResponse } from 'next/server';
import { NEST_GLYPHS } from '@/data/glyphs';
import { reportHubError } from '@/lib/hub-errors';

export async function GET() {
  try {
    return NextResponse.json({
      status: 'ok',
      service: 'nestui',
      glyphCount: NEST_GLYPHS.length,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Unknown healthcheck error');
    await reportHubError({
      message: error.message,
      source: 'api/health',
      severity: 'critical',
      stack: error.stack,
    });
    return NextResponse.json({ status: 'error' }, { status: 500 });
  }
}
