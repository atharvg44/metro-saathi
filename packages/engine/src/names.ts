// Name normalisation used for station lookup and for matching text read from signboards.
// Real signs still say "Civil Court" (old name of District Court) — see data/line3_official_stations.json.

const SYNONYMS: Record<string, string> = {
  'civil court': 'district court',
  'district court pune': 'district court',
};

export function normalizeName(input: string): string {
  const cleaned = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\./g, '') // "S.N.D.T." -> "sndt"
    .replace(/[^a-z0-9ऀ-ॿ\s]/g, ' ') // keep Devanagari letters
    .replace(/\s+/g, ' ')
    .trim();
  return SYNONYMS[cleaned] ?? cleaned;
}

export function sameStationName(a: string, b: string): boolean {
  return normalizeName(a) === normalizeName(b);
}
