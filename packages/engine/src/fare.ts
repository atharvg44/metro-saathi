import type { FareConfig, FarePart, Leg, Operator, PairFareTable, Route } from '@ms/shared';
import type { Network } from './network';

/** Puneri Metro (Line 3) fare from distance. Upper bound of each slab is treated as inclusive (UNCONFIRMED). */
export function puneriFareForKm(km: number, cfg: FareConfig): number {
  for (const slab of cfg.puneri.slabs) if (slab.maxKm === null || km <= slab.maxKm) return slab.fare;
  return cfg.puneri.slabs[cfg.puneri.slabs.length - 1].fare;
}

/** PROTOTYPE estimate for Maha Metro (Lines 1 and 2): real slabs are not collected yet. */
export function mahaFareEstimate(segments: number, cfg: FareConfig): number {
  const raw = cfg.maha.baseFare + cfg.maha.perStop * segments;
  return Math.min(cfg.maha.maxFare, Math.max(cfg.maha.minFare, Math.round(raw)));
}

/** Fare from the chart for a station pair, or null when either station is not in the chart. */
export function pairFare(table: PairFareTable | undefined, a: string, b: string): number | null {
  if (!table) return null;
  const i = table.stations.indexOf(a);
  const j = table.stations.indexOf(b);
  if (i < 0 || j < 0) return null;
  return table.matrix[i][j];
}

/** True when the source chart disagreed with itself on this pair (higher value used). */
export function pairFareConflicts(table: PairFareTable | undefined, a: string, b: string): boolean {
  return !!table?.conflicts.some((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a));
}

export function computeFare(net: Network, legs: Leg[]): Route['fare'] {
  const cfg = net.data.fares;
  const parts: (FarePart & { km: number | null; segments: number; first: string; last: string })[] = [];
  for (const leg of legs) {
    if (leg.kind !== 'ride') continue;
    const operator: Operator = net.line(leg.lineId).operator;
    const last = parts[parts.length - 1];
    const a = net.indexOf(leg.lineId, leg.from);
    const b = net.indexOf(leg.lineId, leg.to);
    const segments = Math.abs(b - a);
    const ca = net.chainage(leg.lineId, leg.from);
    const cb = net.chainage(leg.lineId, leg.to);
    const km = ca !== null && cb !== null ? Math.abs(cb - ca) : null;
    // A Maha Metro line change keeps one ticket; a switch of operator starts a new part.
    if (last && last.operator === operator) {
      last.segments += segments;
      last.last = leg.to;
      last.km = last.km !== null && km !== null ? last.km + km : null;
    } else {
      parts.push({ operator, amount: null, verified: false, km, segments, first: leg.from, last: leg.to });
    }
  }
  for (const p of parts) {
    const isPuneri = p.operator === 'PUNERI_METRO';
    const table = isPuneri ? net.data.pairFares?.puneri : net.data.pairFares?.maha;
    const chart = pairFare(table, p.first, p.last);
    if (chart !== null) {
      // Chart value supplied by the team; unverified if the chart contradicts itself for this pair.
      p.amount = chart;
      p.verified = !pairFareConflicts(table, p.first, p.last);
    } else if (isPuneri) {
      p.amount = p.km === null ? null : puneriFareForKm(p.km, cfg);
      p.verified = false; // boundary rule + approximate distances unconfirmed
    } else {
      p.amount = mahaFareEstimate(p.segments, cfg);
      p.verified = cfg.maha.verified;
    }
  }
  const total = parts.every((p) => p.amount !== null) ? parts.reduce((s, p) => s + (p.amount ?? 0), 0) : null;
  return { total, parts: parts.map(({ operator, amount, verified }) => ({ operator, amount, verified })) };
}
