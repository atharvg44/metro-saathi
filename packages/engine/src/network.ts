import type { Line, LineId, NetworkData, Station, Transfer } from '@ms/shared';

export interface Network {
  data: NetworkData;
  station(id: string): Station | undefined;
  line(id: LineId): Line;
  /** Ordered station ids for a line (ascending seq). */
  sequence(line: LineId): string[];
  /** Index of a station within a line's sequence, or -1. */
  indexOf(line: LineId, stationId: string): number;
  /** Segment minutes between sequence index i and i+1. */
  segmentMinutes(line: LineId, i: number): number;
  chainage(line: LineId, stationId: string): number | null;
  linesAt(stationId: string): LineId[];
  transfersAt(stationId: string): Transfer[];
}

export function buildNetwork(data: NetworkData): Network {
  const byId = new Map(data.stations.map((s) => [s.id, s]));
  const seqs = new Map<LineId, { ids: string[]; minutes: number[]; chain: (number | null)[] }>();
  for (const line of data.lines) {
    const rows = data.lineStations.filter((r) => r.lineId === line.id).sort((a, b) => a.seq - b.seq);
    seqs.set(line.id, {
      ids: rows.map((r) => r.stationId),
      minutes: rows.map((r) => r.minutesToNext ?? 0),
      chain: rows.map((r) => r.chainageKm),
    });
  }
  const linesAtMap = new Map<string, LineId[]>();
  for (const [lineId, s] of seqs) for (const id of s.ids) linesAtMap.set(id, [...(linesAtMap.get(id) ?? []), lineId]);

  return {
    data,
    station: (id) => byId.get(id),
    line: (id) => data.lines.find((l) => l.id === id)!,
    sequence: (line) => seqs.get(line)!.ids,
    indexOf: (line, id) => seqs.get(line)!.ids.indexOf(id),
    segmentMinutes: (line, i) => seqs.get(line)!.minutes[i] ?? 0,
    chainage: (line, id) => {
      const s = seqs.get(line)!;
      const i = s.ids.indexOf(id);
      return i < 0 ? null : s.chain[i];
    },
    linesAt: (id) => linesAtMap.get(id) ?? [],
    transfersAt: (id) => data.transfers.filter((t) => t.a === id || t.b === id),
  };
}

/** Returns a list of data problems (empty = OK). Used by tests and at server start-up. */
export function validateNetwork(data: NetworkData): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const s of data.stations) {
    if (ids.has(s.id)) errors.push(`duplicate station id ${s.id}`);
    ids.add(s.id);
    if (!s.source) errors.push(`station ${s.id} has no source`);
  }
  const aliases = new Map<string, string>();
  for (const s of data.stations)
    for (const a of [s.name.en, ...s.aliases]) {
      const k = a.toLowerCase();
      if (k && aliases.has(k) && aliases.get(k) !== s.id && !(s.id.startsWith('L3_') || aliases.get(k)!.startsWith('L3_')))
        errors.push(`alias "${a}" used by ${aliases.get(k)} and ${s.id}`);
      aliases.set(k, s.id);
    }
  for (const line of data.lines) {
    const rows = data.lineStations.filter((r) => r.lineId === line.id).sort((a, b) => a.seq - b.seq);
    rows.forEach((r, i) => {
      if (r.seq !== i + 1) errors.push(`line ${line.id} seq not contiguous at ${r.stationId}`);
      if (!ids.has(r.stationId)) errors.push(`line ${line.id} references unknown station ${r.stationId}`);
    });
    for (const t of [line.terminals.forward, line.terminals.backward]) if (!ids.has(t)) errors.push(`terminal ${t} unknown`);
    if (rows.length && rows[0].stationId !== line.terminals.backward) errors.push(`line ${line.id} first station is not backward terminal`);
    if (rows.length && rows[rows.length - 1].stationId !== line.terminals.forward) errors.push(`line ${line.id} last station is not forward terminal`);
  }
  for (const t of data.transfers) for (const id of [t.a, t.b]) if (!ids.has(id)) errors.push(`transfer references unknown station ${id}`);
  if (data.pairFares) {
    for (const key of ['puneri', 'maha'] as const) {
      const t = data.pairFares[key];
      const n = t.stations.length;
      if (t.matrix.length !== n || t.matrix.some((r) => r.length !== n)) errors.push(`pairFares.${key} matrix is not ${n}x${n}`);
      for (const id of t.stations) if (!ids.has(id)) errors.push(`pairFares.${key} unknown station ${id}`);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const v = t.matrix[i]?.[j];
          if (v === undefined) continue;
          if (i === j && v !== 0) errors.push(`pairFares.${key} diagonal ${t.stations[i]} is ${v}`);
          if (i !== j && !(v > 0)) errors.push(`pairFares.${key} ${t.stations[i]}-${t.stations[j]} is ${v}`);
          if (v !== t.matrix[j]?.[i]) errors.push(`pairFares.${key} not symmetric at ${t.stations[i]}-${t.stations[j]}`);
        }
    }
  }
  return errors;
}

/** Stations of a line in running order (seq 1..n), as full station records. */
export function orderedLineStations(data: NetworkData, lineId: LineId): Station[] {
  const byId = new Map(data.stations.map((s) => [s.id, s] as const));
  return data.lineStations
    .filter((r) => r.lineId === lineId)
    .sort((a, b) => a.seq - b.seq)
    .map((r) => byId.get(r.stationId)!)
    .filter(Boolean);
}
