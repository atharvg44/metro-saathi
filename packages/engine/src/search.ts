import type { Network } from './network';
import { normalizeName } from './names';

export interface StationMatch {
  id: string;
  name: { en: string; hi: string | null; mr: string | null };
  lines: string[];
  status: 'open' | 'closed';
}

/** Find stations by name or alias in en/hi/mr. Exact first, then ends-with, starts-with, contains. */
const NUM: Record<string, string> = { '1': 'i', '2': 'ii', '3': 'iii' };
const roman = (t: string) => t.split(' ').map((w) => NUM[w] ?? w).join(' ');

export function findStations(net: Network, query: string, limit = 5): StationMatch[] {
  const nq = roman(normalizeName(query));
  if (!nq) return [];
  const scored: [number, StationMatch][] = [];
  for (const s of net.data.stations) {
    let best = 9;
    for (const n of [s.name.en, s.name.hi, s.name.mr, ...s.aliases]) {
      if (!n) continue;
      const k = roman(normalizeName(n));
      const r = k === nq ? 0 : k.endsWith(' ' + nq) ? 1 : k.startsWith(nq) ? 2 : k.includes(nq) ? 3 : 9;
      best = Math.min(best, r);
    }
    if (best < 9) scored.push([best, { id: s.id, name: s.name, lines: s.lines, status: s.status }]);
  }
  return scored.sort((a, b) => a[0] - b[0]).slice(0, limit).map(([, m]) => m);
}
