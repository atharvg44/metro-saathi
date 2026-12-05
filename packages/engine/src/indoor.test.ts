import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { IndoorMap } from '@ms/shared';
import { afterMove, IndoorError, planIndoor, validateIndoor } from './index';

const map: IndoorMap = JSON.parse(readFileSync(fileURLToPath(new URL('../../../data/indoor/district_court.json', import.meta.url)), 'utf-8'));

describe('indoor simulation data', () => {
  it('is valid and flagged as a simulation with sources and the unresolved conflicts', () => {
    expect(validateIndoor(map)).toEqual([]);
    expect(map.simulation).toBe(true);
    expect(map.sources.length).toBeGreaterThan(0);
    expect(map.conflicts.length).toBeGreaterThan(0);
  });
  it('rejects a link between unknown nodes', () => {
    const bad = { ...map, links: [...map.links, { ...map.links[0], id: 'X', b: 'NOPE' }] };
    expect(validateIndoor(bad).join()).toContain('unknown node');
  });
});

describe('planIndoor', () => {
  it('takes the Purple platform to Aqua towards Ramwadi in two vertical steps (up, up)', () => {
    const s = planIndoor(map, 'UG_PURPLE', 'ELEV_AQUA_RAMWADI');
    expect(s.map((x) => x.toLevel)).toEqual(['CONC', 'ELEV']);
    expect(s.every((x) => x.direction === 'up')).toBe(true);
  });
  it('goes down from the Aqua platform to the Purple platform', () => {
    const s = planIndoor(map, 'ELEV_AQUA_VANAZ', 'UG_PURPLE');
    expect(s.map((x) => x.direction)).toEqual(['down', 'down']);
  });
  it('reaches Pink via Aqua and marks that link as conflicting reports', () => {
    const s = planIndoor(map, 'UG_PURPLE', 'ELEV_PINK_MAAN');
    expect(s[s.length - 1].confidence).toBe('conflicting');
    expect(s.at(-1)!.text).toContain('Puneri Metro');
  });
  it('step-free keeps only lifts on vertical steps', () => {
    const s = planIndoor(map, 'STREET', 'ELEV_AQUA_VANAZ', { stepFree: true });
    for (const x of s.filter((y) => y.type === 'vertical')) expect(x.modes).toEqual(['lift']);
  });
  it('same place gives no steps; unknown place throws', () => {
    expect(planIndoor(map, 'CONC', 'CONC')).toEqual([]);
    expect(() => planIndoor(map, 'CONC', 'NOWHERE')).toThrow(IndoorError);
  });
  it('step-free fails honestly when no lift exists on a needed link', () => {
    const noLift = { ...map, links: map.links.map((l) => (l.id === 'L_UG_CONC' ? { ...l, modes: ['escalator' as const, 'stairs' as const] } : l)) };
    expect(() => planIndoor(noLift, 'UG_PURPLE', 'STREET', { stepFree: true })).toThrow(/step-free/);
  });
});

describe('afterMove', () => {
  it('words lift and escalator differently and names the level', () => {
    const step = planIndoor(map, 'UG_PURPLE', 'CONC')[0];
    expect(afterMove(map, step, 'lift')).toContain('Lift up');
    expect(afterMove(map, step, 'escalator')).toContain('Escalator up');
    expect(afterMove(map, step, 'lift')).toContain('concourse');
  });
});
