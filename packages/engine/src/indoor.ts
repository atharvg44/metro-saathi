import type { IndoorMap, IndoorMode, IndoorStep } from '@ms/shared';

export class IndoorError extends Error {}

/** Level order from the top of the picture (index 0) downwards. */
function levelIndex(map: IndoorMap, id: string) {
  return map.levels.findIndex((l) => l.id === id);
}

export function validateIndoor(map: IndoorMap): string[] {
  const errors: string[] = [];
  const levels = new Set(map.levels.map((l) => l.id));
  const nodes = new Set<string>();
  for (const n of map.nodes) {
    if (nodes.has(n.id)) errors.push(`duplicate node ${n.id}`);
    nodes.add(n.id);
    if (!levels.has(n.level)) errors.push(`node ${n.id} on unknown level ${n.level}`);
  }
  const srcs = new Set(map.sources.map((s) => s.id));
  for (const l of map.links) {
    if (!nodes.has(l.a) || !nodes.has(l.b)) errors.push(`link ${l.id} joins unknown node`);
    if (!l.modes.length) errors.push(`link ${l.id} has no modes`);
    for (const s of l.sources) if (!srcs.has(s)) errors.push(`link ${l.id} cites unknown source ${s}`);
    const la = map.nodes.find((n) => n.id === l.a)?.level;
    const lb = map.nodes.find((n) => n.id === l.b)?.level;
    if (l.type === 'vertical' && la === lb) errors.push(`vertical link ${l.id} stays on one level`);
    if (l.type === 'walk' && la !== lb) errors.push(`walk link ${l.id} changes level`);
    if (l.type === 'walk' && l.modes.some((m) => m !== 'walk')) errors.push(`walk link ${l.id} has a vertical mode`);
    if (l.type === 'vertical' && l.modes.includes('walk')) errors.push(`vertical link ${l.id} lists walk`);
  }
  if (!map.simulation) errors.push('indoor maps must be flagged simulation');
  return errors;
}

/**
 * Shortest path between two spots. Fewest links first. With stepFree, only links that offer a lift
 * (or level walks) can be used. No GPS involved: the rider tells us where they are.
 */
export function planIndoor(map: IndoorMap, from: string, to: string, opts: { stepFree?: boolean } = {}): IndoorStep[] {
  if (!map.nodes.some((n) => n.id === from)) throw new IndoorError(`Unknown place: ${from}`);
  if (!map.nodes.some((n) => n.id === to)) throw new IndoorError(`Unknown place: ${to}`);
  if (from === to) return [];
  const usable = (modes: IndoorMode[]) => (opts.stepFree ? modes.filter((m) => m === 'lift' || m === 'walk') : modes);
  const prev = new Map<string, { node: string; linkId: string }>();
  const seen = new Set([from]);
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur === to) break;
    for (const l of map.links) {
      const next = l.a === cur ? l.b : l.b === cur ? l.a : null;
      if (!next || seen.has(next) || !usable(l.modes).length) continue;
      seen.add(next);
      prev.set(next, { node: cur, linkId: l.id });
      queue.push(next);
    }
  }
  if (!prev.has(to)) throw new IndoorError('No way found between those places' + (opts.stepFree ? ' with step-free access.' : '.'));
  const steps: IndoorStep[] = [];
  for (let cur = to; cur !== from; ) {
    const p = prev.get(cur)!;
    const link = map.links.find((l) => l.id === p.linkId)!;
    const a = map.nodes.find((n) => n.id === p.node)!;
    const b = map.nodes.find((n) => n.id === cur)!;
    const ia = levelIndex(map, a.level);
    const ib = levelIndex(map, b.level);
    steps.unshift({
      linkId: link.id,
      type: link.type,
      from: a.id,
      to: b.id,
      fromLevel: a.level,
      toLevel: b.level,
      direction: ib < ia ? 'up' : ib > ia ? 'down' : 'level',
      levelsChanged: Math.abs(ib - ia),
      modes: usable(link.modes),
      confidence: link.confidence,
      text: link.text,
    });
    cur = p.node;
  }
  return steps;
}

/** What to tell the rider after they say how they moved between levels. */
export function afterMove(map: IndoorMap, step: IndoorStep, mode: IndoorMode): string {
  const lvl = map.levels.find((l) => l.id === step.toLevel)!;
  const dir = step.direction === 'up' ? 'up' : 'down';
  if (mode === 'lift') return `Lift ${dir}: choose the button for the ${lvl.name.toLowerCase()}. When the doors open you should be on the ${lvl.name.toLowerCase()}.`;
  if (mode === 'escalator') return `Escalator ${dir}: hold the handrail and ride to the ${lvl.name.toLowerCase()}. Step off and move clear of the exit.`;
  if (mode === 'stairs') return `Stairs ${dir}: take them to the ${lvl.name.toLowerCase()}. Use the handrail.`;
  return step.text ?? 'Follow the signs.';
}
