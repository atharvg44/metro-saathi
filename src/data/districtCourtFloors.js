// District Court — basement (Purple Line) simulation.
// Layout is a clean schematic of the station's emergency-exit board, not to scale.
// Positions are deliberately in one coordinate space so the route polyline can be
// rebuilt for any start/destination pair.

export const DC_LEVELS = [
  {
    id: 'UG',
    label: 'Basement · Purple Line',
    short: 'Basement',
    line: 'L1',
    detail: 'Purple Line platform · lowest level',
    color: '#7B1FA2',
  },
  {
    id: 'CONC',
    label: 'Concourse',
    short: 'Concourse',
    detail: 'AFC gates · customer care · lifts',
    color: '#C9A227',
  },
  {
    id: 'STREET',
    label: 'Street level',
    short: 'Street',
    detail: 'Entrances and exits',
    color: '#0F766E',
  },
  {
    id: 'ELEV',
    label: 'Elevated · Aqua & Pink',
    short: 'Elevated',
    detail: 'Aqua Line & Pink Line platforms',
    color: '#00ACC1',
  },
]

const N = (id, x, y, kind, extra = {}) => ({ id, x, y, kind, ...extra })

export const BASEMENT = {
  viewBox: { w: 1600, h: 400 },
  spineY: 200,
  platform: { x: 100, y: 155, w: 1400, h: 90 },
  tracks: [140, 260],
  outline: { x: 40, y: 40, w: 1520, h: 300 },
  nodes: [
    // ---- upper side of the island platform (facilities from the board) ----
    N('s1', 220, 172, 'stairs', { code: 'S1', side: 'top', stepFree: false }),
    N('l1', 330, 172, 'lift', { code: 'L1', side: 'top', stepFree: true }),
    N('e1', 440, 172, 'escalator', { code: 'E1', side: 'top', stepFree: false }),
    N('s3', 650, 172, 'stairs', { code: 'S3', side: 'top', stepFree: false }),
    N('s4', 760, 172, 'stairs', { code: 'S4', side: 'top', stepFree: false }),

    // ---- lower side ----
    N('l2', 1050, 228, 'lift', { code: 'L2', side: 'bottom', stepFree: true }),
    N('e2', 1160, 228, 'escalator', { code: 'E2', side: 'bottom', stepFree: false }),
    N('s2', 1270, 228, 'stairs', { code: 'S2', side: 'bottom', stepFree: false }),
    N('s5', 1380, 228, 'stairs', { code: 'S5', side: 'bottom', stepFree: false }),

    // ---- help points on the platform spine ----
    N('call_1', 580, 200, 'call', { label: 'Staff call point', stepFree: true }),
    N('call_2', 1220, 200, 'call', { label: 'Staff call point', stepFree: true }),
    N('medical', 900, 200, 'medical', { label: 'Medical point', stepFree: true }),
    N('exit_1', 150, 282, 'exit', { code: '1', label: 'Emergency exit', stepFree: true }),
    N('exit_2', 800, 282, 'exit', { code: '2', label: 'Emergency exit', stepFree: true }),
    N('exit_3', 1450, 282, 'exit', { code: '3', label: 'Emergency exit', stepFree: true }),

    // ---- platform boarding points ----
    N('board_pcmc', 880, 155, 'board', { direction: 'PCMC', stepFree: true }),
    N('board_swargate', 880, 245, 'board', { direction: 'Swargate', stepFree: true }),
  ],
}

export const BASEMENT_NODE = Object.fromEntries(BASEMENT.nodes.map((n) => [n.id, n]))

export function nodeLabel(node, t, direction = 'Swargate') {
  if (!node) return ''
  switch (node.kind) {
    case 'lift':
      return `${t('Lift')} ${node.code}`
    case 'escalator':
      return `${t('Escalator')} ${node.code}`
    case 'stairs':
      return `${t('Stairs')} ${node.code}`
    case 'call':
      return t('Staff call point')
    case 'medical':
      return t('Medical point')
    case 'exit':
      return `${t('Emergency exit')} ${node.code}`
    case 'board':
      return t('Board towards {direction}', { direction: node.direction || direction })
    default:
      return node.label || node.id
  }
}

const KIND_ORDER = ['lift', 'escalator', 'stairs']

/** Pick the nearest node by horizontal distance. */
function nearest(current, wanted) {
  return wanted
    .slice()
    .sort((a, b) => Math.abs(a.x - current.x) - Math.abs(b.x - current.x))[0]
}

function dedupe(points) {
  const out = []
  for (const p of points) {
    const last = out[out.length - 1]
    if (!last || Math.abs(last.x - p.x) > 0.5 || Math.abs(last.y - p.y) > 0.5) out.push(p)
  }
  return out
}

/**
 * Build the basement path for the current need.
 * mode: transfer | staff | lost | lift | exit | emergency | medical | helpline
 */
export function buildBasementRoute({ mode = 'transfer', currentId, stepFree = false, direction = 'Swargate', t = (k) => k }) {
  const nodes = BASEMENT.nodes
  let current = BASEMENT_NODE[currentId] || (stepFree ? BASEMENT_NODE.l2 : BASEMENT_NODE.e2)

  // If step-free is on, do not start on an escalator/stairs.
  if (stepFree && !current.stepFree && ['escalator', 'stairs'].includes(current.kind)) {
    current = nearest(current, nodes.filter((n) => n.kind === 'lift'))
  }

  const lifts = nodes.filter((n) => n.kind === 'lift')
  const calls = nodes.filter((n) => n.kind === 'call')
  const exits = nodes.filter((n) => n.kind === 'exit')

  let dest = null
  let steps = []

  if (mode === 'transfer') {
    dest = BASEMENT_NODE[direction.toLowerCase() === 'pcmc' ? 'board_pcmc' : 'board_swargate']
    steps = [
      {
        title: t("You're at {name}", { name: nodeLabel(current, t, direction) }),
        detail: `${t('Basement · Purple Line')} · ${stepFree ? t('step-free route') : t('escalator route')}`,
        marker: 0,
      },
      {
        title: t('Walk along the Purple platform'),
        detail: t('Follow the platform signs to your boarding point.'),
        marker: 1,
      },
      {
        title: t('Board towards {direction}', { direction: dest.direction }),
        detail: t('Check the train destination board before boarding.'),
        marker: 'end',
      },
    ]
  } else if (mode === 'staff' || mode === 'lost') {
    dest = nearest(current, calls)
    steps = [
      { title: t('Walk to {name}', { name: nodeLabel(dest, t) }), detail: t('Follow the signs along the platform.'), marker: 0 },
      { title: t('Press the call point'), detail: t('Station staff will answer and come to you.'), marker: 'end' },
    ]
  } else if (mode === 'lift') {
    dest = nearest(current, lifts)
    steps = [
      { title: t('Walk to {name}', { name: nodeLabel(dest, t) }), detail: t('The lift is step-free.'), marker: 0 },
      { title: t('Take the lift up to the concourse'), detail: t('Follow the Exit / Concourse signs.'), marker: 'end' },
    ]
  } else if (mode === 'exit' || mode === 'emergency') {
    dest = nearest(current, exits)
    steps = [
      {
        title: t('Walk to {name}', { name: nodeLabel(dest, t) }),
        detail: mode === 'emergency' ? t('Emergency exit — leave the station calmly.') : t('Follow the exit signs.'),
        marker: 0,
      },
      { title: t('Follow the exit signs to the street'), detail: t('Ask staff if you need the accessible exit.'), marker: 'end' },
    ]
  } else if (mode === 'medical') {
    dest = BASEMENT_NODE.medical
    steps = [
      { title: t('Walk to the medical point'), detail: t('Follow the signs along the platform.'), marker: 0 },
      { title: t('Call 108 if needed'), detail: t('Station staff can help you from here.'), marker: 'end' },
    ]
  } else {
    // helpline — no map path
    return { mode, current, dest: null, path: [], steps: [], markers: [], direction, distanceM: 0, minutes: 0 }
  }

  const points = dedupe([
    { x: current.x, y: current.y },
    { x: current.x, y: BASEMENT.spineY },
    { x: dest.x, y: BASEMENT.spineY },
    { x: dest.x, y: dest.y },
  ])

  let total = 0
  for (let i = 1; i < points.length; i++) total += Math.abs(points[i].x - points[i - 1].x) + Math.abs(points[i].y - points[i - 1].y)
  const distanceM = Math.max(5, Math.round(total * 0.16))
  const minutes = Math.max(1, Math.round(distanceM / 35))

  // The step marker maps onto the last point for the final step.
  const resolvedSteps = steps.map((s) => ({
    ...s,
    marker: s.marker === 'end' ? points.length - 1 : Math.min(s.marker, points.length - 1),
  }))

  return {
    mode,
    current,
    dest,
    path: points,
    steps: resolvedSteps,
    direction,
    distanceM,
    minutes,
    stepFree,
  }
}
