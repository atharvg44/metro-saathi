// Shared types for Metro Saathi (web + server + engine). Frozen contract — see docs/PLAYBOOK.md A4/A5.
// Unknown values are `null` or 'unknown'; never invented.

export type LineId = 'L1' | 'L2' | 'L3';
export type Language = 'en' | 'hi' | 'mr';
export type StationStatus = 'open' | 'closed';
export type Tri = 'yes' | 'no' | 'unknown';

export interface LocalizedName {
  en: string;
  hi: string | null; // null = translation pending (UI falls back to English)
  mr: string | null;
}

export type Operator = 'MAHA_METRO' | 'PUNERI_METRO';

export interface Line {
  id: LineId;
  name: string; // "Purple Line"
  colorName: 'Purple' | 'Aqua' | 'Pink';
  operator: Operator;
  // Direction labels: "forward" = increasing seq
  terminals: { forward: string; backward: string }; // station ids
}

export interface FareConfig {
  boardWaitMinutes: number; // assumed average wait when boarding (approximate)
  sameStationLineChangeMinutes: number;
  puneri: { slabs: { maxKm: number | null; fare: number }[]; verified: boolean; source: string };
  maha: { baseFare: number; perStop: number; minFare: number; maxFare: number; verified: boolean; note: string };
}

/** Pair-by-pair fares between stations (symmetric; higher value kept where the source chart disagrees with itself). */
export interface PairFareTable {
  stations: string[];
  matrix: number[][];
  conflicts: { a: string; b: string; values: number[]; used: number }[];
}

export interface PairFares {
  note: string;
  puneri: PairFareTable;
  maha: PairFareTable;
}

export interface NetworkData {
  stations: Station[];
  lines: Line[];
  lineStations: LineStation[];
  transfers: Transfer[];
  fares: FareConfig;
  /** Optional chart fares; when present they replace the distance/stop estimates. */
  pairFares?: PairFares;
}

export interface Station {
  id: string; // e.g. L3_MAAN, MM_DISTRICT_COURT, L1_SHIVAJI_NAGAR
  code: string | null; // official code, e.g. "PMR 1" (Line 3)
  lines: LineId[];
  name: LocalizedName;
  aliases: string[];
  lat: number | null;
  lng: number | null;
  status: StationStatus;
  access: { lift: Tri; ramp: Tri; escalator: Tri };
  gates: { id: string; label: string }[];
  platforms: { id: string; label: string; towardsStationId: string | null }[];
  source: string;
  verified: boolean;
}

export interface LineStation {
  lineId: LineId;
  stationId: string;
  seq: number;
  chainageKm: number | null;
  minutesToNext: number | null;
  approx: boolean;
}

export interface Transfer {
  a: string;
  b: string;
  walkM: number | null;
  walkMin: number | null;
  operatorChange: boolean;
  stepFree: Tri;
  active: boolean;
  notes: string;
}

export type Leg =
  | { kind: 'walk'; from: string; to: string; meters: number | null; minutes: number | null }
  | {
      kind: 'ride';
      lineId: LineId;
      from: string;
      to: string;
      towards: string; // terminal station id the train is heading to
      platform: string | null; // e.g. "Platform 2 — Maan Depot (Up Line)"; null when unknown
      stops: string[]; // intermediate OPEN stations (excl. from/to)
      skipped: string[]; // closed stations the train passes without stopping
      minutes: number;
    }
  | { kind: 'transfer'; from: string; to: string; walkM: number | null; instructions: string[]; operatorChange: boolean }
  | { kind: 'exit'; station: string; gateId: string | null; label: string };

export interface FarePart {
  operator: 'MAHA_METRO' | 'PUNERI_METRO';
  amount: number | null;
  verified: boolean;
}

export interface Route {
  id: string;
  legs: Leg[];
  totalMinutes: number;
  fare: { total: number | null; parts: FarePart[] };
  stepFree: { status: Tri; warnings: string[] };
  warnings: string[];
}

export interface DemoTicket {
  v: 1;
  orderId: string;
  operator: 'MAHA_METRO_DEMO' | 'PUNERI_METRO_DEMO';
  from: string;
  to: string;
  issuedAt: string;
  expiresAt: string;
  demo: true; // always true — tickets are simulated and not valid for travel
  sig: string;
}

export interface ApiError {
  error: { code: string; message: string; userMessage: string };
}

export interface HealthResponse {
  ok: true;
  version: string;
  time: string;
}

/** Rough indoor simulation of one station. Not an official plan. */
export type IndoorMode = 'escalator' | 'lift' | 'stairs' | 'walk';

export interface IndoorMap {
  id: string;
  title: string;
  simulation: true;
  disclaimer: string;
  sources: { id: string; label: string; url: string; says: string }[];
  conflicts: string[];
  levels: { id: string; name: string; short: string; y: number; note: string; sources: string[] }[];
  nodes: { id: string; level: string; x: number; label: string; short: string; hint: string }[];
  links: {
    id: string;
    a: string;
    b: string;
    type: 'vertical' | 'walk';
    modes: IndoorMode[];
    confidence: 'reported' | 'assumed' | 'conflicting';
    sources: string[];
    text?: string;
  }[];
}

export interface IndoorStep {
  linkId: string;
  type: 'vertical' | 'walk';
  from: string;
  to: string;
  fromLevel: string;
  toLevel: string;
  direction: 'up' | 'down' | 'level';
  levelsChanged: number;
  modes: IndoorMode[];
  confidence: 'reported' | 'assumed' | 'conflicting';
  text?: string;
}
