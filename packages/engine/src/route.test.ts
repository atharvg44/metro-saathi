import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { NetworkData } from '@ms/shared';
import { buildNetwork, planRoute, puneriFareForKm, mahaFareEstimate, RouteError, validateNetwork } from './index';

const data: NetworkData = JSON.parse(readFileSync(fileURLToPath(new URL('../../../data/network.json', import.meta.url)), 'utf-8'));
const net = buildNetwork(data);
const ride = (r: ReturnType<typeof planRoute>) => r.legs.filter((l) => l.kind === 'ride') as Extract<(typeof r.legs)[number], { kind: 'ride' }>[];

describe('U-10 data integrity', () => {
  it('has no data problems', () => {
    expect(validateNetwork(data)).toEqual([]);
  });
  it('has 52 stations: 14 L1 + 15 L2 own + 23 L3 (District Court shared by L1/L2)', () => {
    expect(data.stations.length).toBe(52);
  });
  it('lists closed stations as expected (Range Hill + four Line 3 stations)', () => {
    const closed = data.stations.filter((s) => s.status === 'closed').map((s) => s.id).sort();
    expect(closed).toEqual(['L1_RANGE_HILL', 'L3_BANER_GAON', 'L3_BANER_PASHAN_LINK_ROAD', 'L3_BHOSALE_NAGAR', 'L3_SHIVAJI_NAGAR']);
  });
});

describe('T1 Anand Nagar -> Hinjawadi Ph-II Circle-I (two operators)', () => {
  const r = planRoute(net, 'L2_ANAND_NAGAR', 'L3_HINJAWADI_PHASE_II_CIRCLE_I');
  it('rides Aqua towards Ramwadi to District Court', () => {
    const [a] = ride(r);
    expect(a.lineId).toBe('L2');
    expect(a.from).toBe('L2_ANAND_NAGAR');
    expect(a.to).toBe('MM_DISTRICT_COURT');
    expect(a.towards).toBe('L2_RAMWADI');
  });
  it('transfers on foot with an operator change', () => {
    const t = r.legs.find((l) => l.kind === 'transfer');
    expect(t && t.kind === 'transfer' && t.operatorChange).toBe(true);
  });
  it('rides Pink towards Maan on Platform 2', () => {
    const [, b] = ride(r);
    expect(b.lineId).toBe('L3');
    expect(b.towards).toBe('L3_MAAN');
    expect(b.platform).toContain('Platform 2');
    expect(b.to).toBe('L3_HINJAWADI_PHASE_II_CIRCLE_I');
  });
  it('has one fare part per operator and a total', () => {
    expect(r.fare.parts.map((p) => p.operator)).toEqual(['MAHA_METRO', 'PUNERI_METRO']);
    expect(r.fare.total).not.toBeNull();
    expect(r.fare.parts.every((p) => !p.verified)).toBe(true); // estimates are never labelled verified
  });
});

describe('U-02 Maan -> District Court (Line 3 end to end)', () => {
  const r = planRoute(net, 'L3_MAAN', 'L3_DISTRICT_COURT');
  it('is one ride towards District Court on Platform 1', () => {
    const rides = ride(r);
    expect(rides.length).toBe(1);
    expect(rides[0].towards).toBe('L3_DISTRICT_COURT');
    expect(rides[0].platform).toContain('Platform 1');
  });
  it('skips the four closed stations and does not stop there', () => {
    const [x] = ride(r);
    expect(x.skipped.sort()).toEqual(['L3_BANER_GAON', 'L3_BANER_PASHAN_LINK_ROAD', 'L3_BHOSALE_NAGAR', 'L3_SHIVAJI_NAGAR']);
    for (const id of x.skipped) expect(x.stops).not.toContain(id);
  });
  it('costs the reported maximum fare of 62', () => {
    expect(r.fare.total).toBe(62);
  });
});

describe('T4 PCMC -> Swargate (Line 1 end to end, not split)', () => {
  const r = planRoute(net, 'L1_PCMC', 'L1_SWARGATE');
  it('is a single continuous ride towards Swargate that skips Range Hill', () => {
    const rides = ride(r);
    expect(rides.length).toBe(1);
    expect(rides[0].towards).toBe('L1_SWARGATE');
    expect(rides[0].skipped).toEqual(['L1_RANGE_HILL']);
    expect(rides[0].stops).toContain('L1_SHIVAJI_NAGAR');
    expect(r.legs.some((l) => l.kind === 'transfer')).toBe(false);
  });
});

describe('T2 Hinjawadi Ph-I -> Mahatma Phule Mandai (towards Dagdusheth)', () => {
  it('goes Pink towards District Court, walks over, then Purple towards Swargate', () => {
    const r = planRoute(net, 'L3_HINJAWADI_PHASE_I', 'L1_MAHATMA_PHULE_MANDAI');
    const [a, b] = ride(r);
    expect(a.towards).toBe('L3_DISTRICT_COURT');
    expect(b.lineId).toBe('L1');
    expect(b.towards).toBe('L1_SWARGATE');
    expect(r.fare.parts.map((p) => p.operator)).toEqual(['PUNERI_METRO', 'MAHA_METRO']);
  });
});

describe('Line change inside Maha Metro (District Court, L1 <-> L2)', () => {
  it('uses a same-station change, no operator change, one fare part', () => {
    const r = planRoute(net, 'L1_BOPODI', 'L2_PMC');
    const rides = ride(r);
    expect(rides.map((x) => x.lineId)).toEqual(['L1', 'L2']);
    expect(rides[1].towards).toBe('L2_VANAZ');
    const t = r.legs.find((l) => l.kind === 'transfer');
    expect(t && t.kind === 'transfer' && t.operatorChange).toBe(false);
    expect(r.fare.parts.length).toBe(1);
  });
});

describe('U-11 two Shivaji Nagar nodes', () => {
  it('Line 1 Shivaji Nagar is routable', () => {
    expect(() => planRoute(net, 'L1_KHADKI', 'L1_SHIVAJI_NAGAR')).not.toThrow();
  });
  it('Line 3 Shivaji Nagar is closed with suggested alternatives', () => {
    try {
      planRoute(net, 'L3_AUNDH', 'L3_SHIVAJI_NAGAR');
      throw new Error('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(RouteError);
      expect((e as RouteError).code).toBe('STATION_CLOSED');
      expect((e as RouteError).alternatives.length).toBeGreaterThan(0);
    }
  });
  it('the inactive Shivaji Nagar interchange is never used', () => {
    const r = planRoute(net, 'L1_SHIVAJI_NAGAR', 'L3_AUNDH');
    const t = r.legs.find((l) => l.kind === 'transfer');
    expect(t && t.kind === 'transfer' && [t.from, t.to].sort()).toEqual(['L3_DISTRICT_COURT', 'MM_DISTRICT_COURT']);
  });
});

describe('errors (U-04, U-06)', () => {
  it('rejects unknown stations', () => {
    expect(() => planRoute(net, 'NOPE', 'L1_PCMC')).toThrowError(RouteError);
  });
  it('rejects same start and end', () => {
    expect(() => planRoute(net, 'L1_PCMC', 'L1_PCMC')).toThrowError(/same station/);
  });
  it('rejects closed Range Hill as destination', () => {
    expect(() => planRoute(net, 'L1_KHADKI', 'L1_RANGE_HILL')).toThrowError(/not open yet/);
  });
});

describe('U-07 fare slab boundaries (upper bound inclusive — UNCONFIRMED rule)', () => {
  const f = data.fares;
  it.each([
    [0.5, 12], [2, 12], [2.01, 25], [4, 25], [4.01, 37], [8, 37], [8.01, 43], [12, 43], [12.01, 49], [18, 49], [18.01, 62], [23.2, 62],
  ])('%s km -> Rs %s', (km, fare) => {
    expect(puneriFareForKm(km, f)).toBe(fare);
  });
  it('Maha estimate stays within the reported 10-35 range', () => {
    expect(mahaFareEstimate(1, f)).toBeGreaterThanOrEqual(10);
    expect(mahaFareEstimate(100, f)).toBe(35);
  });
});

describe('U-08 step-free honesty', () => {
  it('is "unknown" (not "yes") when lift data for Line 1/2 stations is missing', () => {
    const r = planRoute(net, 'L2_ANAND_NAGAR', 'L3_HINJAWADI_PHASE_II_CIRCLE_I', { stepFree: true });
    expect(r.stepFree.status).toBe('unknown');
    expect(r.stepFree.warnings.some((w) => w.includes('Anand Nagar'))).toBe(true);
  });
  it('is "yes" on Line 3 only trips where official lift data exists', () => {
    const r = planRoute(net, 'L3_MAAN', 'L3_AUNDH', { stepFree: true });
    expect(r.stepFree.status).toBe('yes');
  });
});
