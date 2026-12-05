import { describe, expect, it } from 'vitest';
import { normalizeName, sameStationName } from './names';

describe('normalizeName', () => {
  it('lowercases, strips punctuation and collapses spaces', () => {
    expect(normalizeName('  Maan - MIDC Circle,  Phase II ')).toBe('maan midc circle phase ii');
  });
  it('treats old name Civil Court as District Court', () => {
    expect(normalizeName('Civil Court')).toBe('district court');
    expect(sameStationName('CIVIL COURT', 'District Court, Pune')).toBe(true);
  });
  it('matches dotted official spellings', () => {
    expect(sameStationName('S.N.D.T. College', 'SNDT College')).toBe(true);
    expect(sameStationName('R.T.O Pune', 'RTO Pune')).toBe(true);
  });
  it('keeps Devanagari text', () => {
    expect(normalizeName('जिल्हा न्यायालय')).toBe('जिल्हा न्यायालय');
  });
  it('does not equate different stations', () => {
    expect(sameStationName('Shivaji Nagar', 'District Court')).toBe(false);
  });
});
