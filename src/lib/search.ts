/** Zero-dependency fuzzy search with typo tolerance for NestUI glyphs. */
import type { NestGlyphItem } from '@/data/glyphs';

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 3) return 99;
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

export function scoreGlyphMatch(item: NestGlyphItem, rawQuery: string): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 1;

  const haystack = [
    item.name.toLowerCase(),
    item.id.toLowerCase(),
    item.shortcode.toLowerCase(),
    ...item.tags.map((t) => t.toLowerCase()),
  ];

  // Exact or substring match gets highest score
  for (const token of haystack) {
    if (token === q) return 100;
    if (token.includes(q)) return 80;
  }

  // Fuzzy edit-distance match for typos (e.g. "terimnal" -> "terminal")
  if (q.length >= 3) {
    let best = 0;
    for (const token of haystack) {
      const words = token.split(/[-_\s]+/);
      for (const w of words) {
        const dist = editDistance(q, w);
        const maxAllowed = q.length >= 6 ? 2 : 1;
        if (dist <= maxAllowed) {
          best = Math.max(best, 60 - dist * 15);
        }
      }
    }
    return best;
  }

  return 0;
}
