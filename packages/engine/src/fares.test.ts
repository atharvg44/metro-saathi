import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { NetworkData, PairFares } from '@ms/shared';
import { buildNetwork, planRoute, validateNetwork, pairFare } from './index';

const dir = (f: string) => fileURLToPath(new URL(`../../../data/${f}`, import.meta.url));
const data: NetworkData = JSON.parse(readFileSync(dir('network.json'), 'utf-8'));
const pairs: PairFares = JSON.parse(readFileSync(dir('fares_matrix.json'), 'utf-8'));
data.pairFares = pairs;
const net = buildNetwork(data);

describe('pair fare chart data (team-supplied, hand transcribed)', () => {
  it('passes network validation (stations exist, symmetric, zero diagonal)', () => {
    expect(validateNetwork(data)).toEqual([]);
  });
  it('covers 23 Line 3 stations and 28 Maha Metro stations', () => {
    expect(pairs.puneri.stations.length).toBe(23);
    expect(pairs.maha.stations.length).toBe(28);
  });
  it('uses only the fare values printed on the charts', () => {
    const allowed = (t: number[][], set: number[]) => t.flat().every((v) => v === 0 || set.includes(v));
    expect(allowed(pairs.puneri.matrix, [12, 25, 37, 43, 49, 62])).toBe(true);
    expect(allowed(pairs.maha.matrix, [10, 15, 20, 25, 30, 35])).toBe(true);
  });
  it('fares never fall when moving further along Line 3 from either terminal', () => {
    const m = pairs.puneri.matrix;
    for (const row of [0, 22]) {
      const seq = m[row];
      const dir = row === 0 ? 1 : -1;
      for (let j = 1; j < 23; j++) {
        const a = dir === 1 ? j - 1 : 23 - j;
        const b = dir === 1 ? j : 22 - j;
        expect(seq[b] >= seq[a]).toBe(true);
      }
    }
  });
  it('documents every disagreement in the Maha chart (11 pairs, higher value used)', () => {
    expect(pairs.maha.conflicts.length).toBe(11);
    for (const c of pairs.maha.conflicts) {
      expect(c.used).toBe(Math.max(...c.values));
      expect(pairFare(pairs.maha, c.a, c.b)).toBe(c.used);
    }
  });
});

describe('route fares from the chart', () => {
  it('Maan to District Court is Rs 62 and verified', () => {
    const r = planRoute(net, 'L3_MAAN', 'L3_DISTRICT_COURT');
    expect(r.fare.total).toBe(62);
    expect(r.fare.parts[0].verified).toBe(true);
  });
  it('Anand Nagar to Hinjawadi Ph-II Circle-I is two tickets: Rs 20 + Rs 62', () => {
    const r = planRoute(net, 'L2_ANAND_NAGAR', 'L3_HINJAWADI_PHASE_II_CIRCLE_I');
    expect(r.fare.parts.map((p) => p.amount)).toEqual([20, 62]);
    expect(r.fare.total).toBe(82);
  });
  it('District Court to Mahatma Phule Mandai is Rs 15 (the old estimate gave 13)', () => {
    const r = planRoute(net, 'MM_DISTRICT_COURT', 'L1_MAHATMA_PHULE_MANDAI');
    expect(r.fare.total).toBe(15);
  });
  it('a Line 1 to Line 2 change at District Court is one Maha ticket priced end to end', () => {
    const r = planRoute(net, 'L1_PCMC', 'L2_RAMWADI');
    expect(r.fare.parts.length).toBe(1);
    expect(r.fare.total).toBe(35);
  });
  it('a pair the chart disagrees with itself on is quoted at the higher fare and not verified', () => {
    const r = planRoute(net, 'L1_SANT_TUKARAM_NAGAR', 'L2_GARWARE_COLLEGE');
    expect(r.fare.total).toBe(30);
    expect(r.fare.parts[0].verified).toBe(false);
  });
});

import { orderedLineStations } from './index';

describe('line view data (feeds the map screen)', () => {
  it('lists every station on at least one line, in running order', () => {
    const onLine = new Set(['L1', 'L2', 'L3'].flatMap((l) => orderedLineStations(data, l as 'L1').map((s) => s.id)));
    expect(data.stations.filter((s) => !onLine.has(s.id))).toEqual([]);
  });
  it('has 14, 16 and 23 stations on Lines 1, 2 and 3, with District Court shared by 1 and 2', () => {
    expect(orderedLineStations(data, 'L1').length).toBe(14);
    expect(orderedLineStations(data, 'L2').length).toBe(16);
    expect(orderedLineStations(data, 'L3').length).toBe(23);
    expect(orderedLineStations(data, 'L1').some((s) => s.id === 'MM_DISTRICT_COURT')).toBe(true);
    expect(orderedLineStations(data, 'L2').some((s) => s.id === 'MM_DISTRICT_COURT')).toBe(true);
  });
  it('starts Line 3 at Maan and ends it at District Court', () => {
    const l3 = orderedLineStations(data, 'L3');
    expect(l3[0].id).toBe('L3_MAAN');
    expect(l3[l3.length - 1].id).toBe('L3_DISTRICT_COURT');
  });
});

import { findStations } from './index';

describe('findStations', () => {
  it('finds by English, alias and Marathi names, exact matches first', () => {
    expect(findStations(net, 'maan')[0].id).toBe('L3_MAAN');
    expect(findStations(net, 'civil court').some((m) => m.id === 'MM_DISTRICT_COURT')).toBe(true);
    expect(findStations(net, 'swargate')[0].id).toBe('L1_SWARGATE');
    expect(findStations(net, 'zzzz')).toEqual([]);
  });
  it('reports closed stations as closed so callers can refuse them', () => {
    expect(findStations(net, 'baner gaon')[0].status).toBe('closed');
  });
});
