export const DISTRICT_COURT = {
  levels: [
    { id: 'ELEV', label: 'Elevated platforms', short: 'Elevated', y: 66, accent: '#00ACC1' },
    { id: 'STREET', label: 'Street level', short: 'Street', y: 164, accent: '#C9A227' },
    { id: 'CONC', label: 'Concourse & AFC', short: 'Concourse', y: 262, accent: '#7B1FA2' },
    { id: 'UG', label: 'Underground platform', short: 'Underground', y: 360, accent: '#7B1FA2' },
  ],
  nodes: [
    { id: 'ELEV_AQUA_RAMWADI', level: 'ELEV', x: 76, short: 'Aqua → Ramwadi', color: '#00ACC1' },
    { id: 'ELEV_AQUA_VANAZ', level: 'ELEV', x: 156, short: 'Aqua → Vanaz', color: '#00ACC1' },
    { id: 'ELEV_PINK_MAAN', level: 'ELEV', x: 254, short: 'Pink → Maan', color: '#E91E63' },
    { id: 'ELEV_PINK_ARRIVE', level: 'ELEV', x: 332, short: 'Pink arrival', color: '#E91E63' },
    { id: 'STREET', level: 'STREET', x: 190, short: 'Entrance / Exit', color: '#C9A227' },
    { id: 'CONC', level: 'CONC', x: 190, short: 'Concourse · AFC', color: '#7B1FA2' },
    { id: 'UG_PURPLE', level: 'UG', x: 190, short: 'Purple platform', color: '#7B1FA2' },
  ],
}

export const STEP_FREE_COPY = {
  normal: {
    title: 'Take the escalator down to the Purple Line',
    detail: 'Follow the Purple Line signs to the underground platform.',
    meta: '~2 min · 80 m',
    steps: ['Escalator down to concourse', 'Follow Purple Line signs', 'Escalator down to platform'],
  },
  stepFree: {
    title: 'Take the lifts to the Purple Line',
    detail: 'Lift 3 to the concourse, then Lift 1 to the underground platform.',
    meta: '~3 min · 90 m',
    steps: ['Lift 3 down to concourse', 'Follow step-free signs', 'Lift 1 down to platform'],
  },
}
