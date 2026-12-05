import type { Leg, LineId, Route, Station, Tri } from '@ms/shared';
import { computeFare } from './fare';
import type { Network } from './network';

export type RouteErrorCode = 'UNKNOWN_STATION' | 'STATION_CLOSED' | 'SAME_STATION' | 'NO_ROUTE';

export class RouteError extends Error {
  constructor(
    public code: RouteErrorCode,
    message: string,
    public alternatives: string[] = [],
  ) {
    super(message);
    this.name = 'RouteError';
  }
}

export interface RouteOptions {
  stepFree?: boolean;
}

type Move =
  | { type: 'board'; line: LineId }
  | { type: 'ride'; line: LineId; fromIdx: number; toIdx: number }
  | { type: 'alight' }
  | { type: 'walk'; transferIndex: number };

interface Prev {
  key: string;
  move: Move;
  cost: number;
}

const key = (s: string, l: LineId | '') => `${s}|${l}`;

/** Open stations next to a closed station on its line(s) — suggested alternatives. */
export function alternativesFor(net: Network, stationId: string, limit = 3): string[] {
  const out: string[] = [];
  for (const line of net.linesAt(stationId)) {
    const seq = net.sequence(line);
    const i = seq.indexOf(stationId);
    for (let d = 1; d < seq.length && out.length < limit * 2; d++) {
      for (const j of [i - d, i + d]) {
        const id = seq[j];
        if (id && net.station(id)?.status === 'open' && !out.includes(id)) out.push(id);
      }
      if (out.length >= 2) break;
    }
  }
  return out.slice(0, limit);
}

export function planRoute(net: Network, from: string, to: string, opts: RouteOptions = {}): Route {
  const sFrom = net.station(from);
  const sTo = net.station(to);
  if (!sFrom) throw new RouteError('UNKNOWN_STATION', `Unknown station: ${from}`);
  if (!sTo) throw new RouteError('UNKNOWN_STATION', `Unknown station: ${to}`);
  if (from === to) throw new RouteError('SAME_STATION', 'Start and destination are the same station');
  for (const s of [sFrom, sTo])
    if (s.status === 'closed') throw new RouteError('STATION_CLOSED', `${s.name.en} is not open yet`, alternativesFor(net, s.id));

  const cfg = net.data.fares;
  const stepFree = !!opts.stepFree;
  const liftOk = (s: Station) => !stepFree || s.access.lift !== 'no';

  // Dijkstra over (station, line-currently-on | '' = on foot / in station)
  const dist = new Map<string, number>();
  const prev = new Map<string, Prev>();
  const open: { k: string; d: number }[] = [];
  const push = (k: string, d: number, p?: Prev) => {
    if (d < (dist.get(k) ?? Infinity)) {
      dist.set(k, d);
      if (p) prev.set(k, p);
      open.push({ k, d });
    }
  };
  push(key(from, ''), 0);
  let goal: string | null = null;

  while (open.length) {
    open.sort((a, b) => a.d - b.d);
    const { k, d } = open.shift()!;
    if (d > (dist.get(k) ?? Infinity)) continue;
    const [sid, lid] = k.split('|') as [string, LineId | ''];
    const st = net.station(sid)!;
    if (sid === to && k !== key(from, '')) {
      goal = k;
      break;
    }
    if (lid === '') {
      // board any line serving this open station
      if (st.status === 'open' && liftOk(st))
        for (const line of net.linesAt(sid)) push(key(sid, line), d + cfg.boardWaitMinutes, { key: k, move: { type: 'board', line }, cost: cfg.boardWaitMinutes });
      // walk across an active transfer
      net.data.transfers.forEach((t, transferIndex) => {
        if (!t.active || (stepFree && t.stepFree === 'no')) return;
        const other = t.a === sid ? t.b : t.b === sid ? t.a : null;
        if (!other || net.station(other)?.status !== 'open') return;
        const c = t.walkMin ?? 8;
        push(key(other, ''), d + c, { key: k, move: { type: 'walk', transferIndex }, cost: c });
      });
    } else {
      const i = net.indexOf(lid, sid);
      const seq = net.sequence(lid);
      for (const j of [i - 1, i + 1]) {
        if (j < 0 || j >= seq.length) continue;
        const c = net.segmentMinutes(lid, Math.min(i, j));
        push(key(seq[j], lid), d + c, { key: k, move: { type: 'ride', line: lid, fromIdx: i, toIdx: j }, cost: c });
      }
      // alight (only at open stations); extra time when changing lines inside a multi-line station
      if (st.status === 'open' && liftOk(st) && sid !== to) {
        const extra = net.linesAt(sid).length > 1 ? Math.max(0, cfg.sameStationLineChangeMinutes - cfg.boardWaitMinutes) : 0;
        push(key(sid, ''), d + extra, { key: k, move: { type: 'alight' }, cost: extra });
      }
    }
  }
  if (!goal) throw new RouteError('NO_ROUTE', `No route from ${sFrom.name.en} to ${sTo.name.en}`);

  // Reconstruct moves
  const moves: { move: Move; cost: number; fromKey: string }[] = [];
  for (let k = goal; k !== key(from, ''); ) {
    const p = prev.get(k)!;
    moves.unshift({ move: p.move, cost: p.cost, fromKey: p.key });
    k = p.key;
  }

  const legs: Leg[] = [];
  const usedStations = new Set<string>([from, to]);
  let currentRide: Extract<Leg, { kind: 'ride' }> | null = null;
  let rideStartIdx = 0;
  const closeRide = () => {
    currentRide = null;
  };
  const warnings: string[] = [];

  for (const m of moves) {
    const mv = m.move;
    if (mv.type === 'ride') {
      const seq = net.sequence(mv.line);
      if (!currentRide) {
        const line = net.line(mv.line);
        const forward = mv.toIdx > mv.fromIdx;
        const towards = forward ? line.terminals.forward : line.terminals.backward;
        const fromSt = net.station(seq[mv.fromIdx])!;
        const plat = fromSt.platforms.find((p) => p.towardsStationId === towards);
        rideStartIdx = mv.fromIdx;
        currentRide = { kind: 'ride', lineId: mv.line, from: seq[mv.fromIdx], to: seq[mv.toIdx], towards, platform: plat?.label ?? null, stops: [], skipped: [], minutes: 0 };
        legs.push(currentRide);
      }
      currentRide.to = seq[mv.toIdx];
      currentRide.minutes += m.cost;
    } else if (mv.type === 'alight') {
      if (currentRide) {
        // stops between start and end
        const seq = net.sequence(currentRide.lineId);
        const a = rideStartIdx;
        const b = seq.indexOf(currentRide.to);
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        const mid = seq.slice(lo + 1, hi);
        const ordered = b > a ? mid : [...mid].reverse();
        currentRide.stops = ordered.filter((id) => net.station(id)!.status === 'open');
        currentRide.skipped = ordered.filter((id) => net.station(id)!.status === 'closed');
        usedStations.add(currentRide.from).add(currentRide.to);
      }
      closeRide();
    } else if (mv.type === 'walk') {
      const t = net.data.transfers[mv.transferIndex];
      const fromId = m.fromKey.split('|')[0];
      const toId = t.a === fromId ? t.b : t.a;
      const fromSt = net.station(fromId)!;
      const toSt = net.station(toId)!;
      const walkM = t.walkM;
      const instructions = t.operatorChange
        ? [
            `Leave ${fromSt.lines.some((l) => net.line(l).operator === 'MAHA_METRO') ? 'Maha Metro' : 'Puneri Metro'} gates at ${fromSt.name.en}.`,
            `Walk ${walkM ? `about ${walkM} m ` : ''}to ${toSt.name.en} (${toSt.lines.some((l) => net.line(l).operator === 'PUNERI_METRO') ? 'Puneri Metro' : 'Maha Metro'}).`,
            `Enter the other operator's gates — this is a separate ticket/QR.`,
          ]
        : [`Walk to ${toSt.name.en}.`];
      legs.push({ kind: 'transfer', from: fromId, to: toId, walkM, instructions, operatorChange: t.operatorChange });
      usedStations.add(fromId).add(toId);
      if (t.stepFree === 'unknown') warnings.push(`Step-free access of the walk between ${fromSt.name.en} and ${toSt.name.en} is not confirmed.`);
    }
  }
  // final ride (arrived at destination while still on train)
  if (currentRide) {
    const r: Extract<Leg, { kind: 'ride' }> = currentRide;
    const seq = net.sequence(r.lineId);
    const a = rideStartIdx;
    const b = seq.indexOf(r.to);
    const mid = seq.slice(Math.min(a, b) + 1, Math.max(a, b));
    const ordered = b > a ? mid : [...mid].reverse();
    r.stops = ordered.filter((id) => net.station(id)!.status === 'open');
    r.skipped = ordered.filter((id) => net.station(id)!.status === 'closed');
  }

  // Insert "change line" legs where two rides touch at the same station (same operator system)
  const withChanges: Leg[] = [];
  legs.forEach((leg, i) => {
    const before = legs[i - 1];
    if (leg.kind === 'ride' && before && before.kind === 'ride' && before.to === leg.from) {
      const line = net.line(leg.lineId);
      const towardsName = net.station(leg.towards)!.name.en;
      withChanges.push({
        kind: 'transfer',
        from: leg.from,
        to: leg.from,
        walkM: null,
        instructions: [`Change to the ${line.name} towards ${towardsName}; follow the signs to that platform.`],
        operatorChange: false,
      });
    }
    withChanges.push(leg);
  });

  const exitSt = net.station(to)!;
  const gateText = exitSt.gates.length ? ` Gates: ${exitSt.gates.map((g) => `${g.id.replace('G', 'Gate 0')} (${g.label})`).join(', ')}.` : '';
  withChanges.push({ kind: 'exit', station: to, gateId: null, label: `Exit at ${exitSt.name.en}.${gateText}` });

  // Step-free summary
  let sf: Tri = 'yes';
  const sfWarnings: string[] = [];
  for (const id of usedStations) {
    const lift = net.station(id)!.access.lift;
    if (lift === 'no') sf = 'no';
    else if (lift === 'unknown') {
      if (sf !== 'no') sf = 'unknown';
      sfWarnings.push(`Lift information for ${net.station(id)!.name.en} is not available.`);
    }
  }
  if (warnings.length && sf === 'yes') sf = 'unknown';
  sfWarnings.push(...warnings);

  const routeWarnings: string[] = [];
  for (const l of withChanges) if (l.kind === 'ride' && l.skipped.length) routeWarnings.push(`Trains do not stop at ${l.skipped.map((id) => net.station(id)!.name.en).join(', ')} (not open yet).`);
  routeWarnings.push('Travel times are estimates. Fares marked unverified are prototype estimates.');

  const fare = computeFare(net, withChanges);
  const totalMinutes = Math.round(moves.reduce((s, m) => s + m.cost, 0));
  return {
    id: `${from}__${to}__${stepFree ? 'sf' : 'std'}`,
    legs: withChanges,
    totalMinutes,
    fare,
    stepFree: { status: sf, warnings: sfWarnings },
    warnings: routeWarnings,
  };
}
