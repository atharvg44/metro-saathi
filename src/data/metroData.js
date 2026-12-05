// Pune Metro data — normalised from the official route map (punemetrorail.org)
// and the Puneri Metro Line 3 station list. Schematic x/y are hand-placed for
// the Metro Saathi network map (not geographic).

export const LINES = {
  L1: {
    id: 'L1',
    name: 'Purple Line',
    short: 'Purple',
    operator: 'Maha Metro',
    color: '#7B1FA2',
    soft: '#F1E4F7',
    text: '#5B1478',
  },
  L2: {
    id: 'L2',
    name: 'Aqua Line',
    short: 'Aqua',
    operator: 'Maha Metro',
    color: '#00ACC1',
    soft: '#DDF5F8',
    text: '#006C7A',
  },
  L3: {
    id: 'L3',
    name: 'Pink Line',
    short: 'Pink',
    operator: 'Puneri Metro',
    color: '#E91E63',
    soft: '#FCE2EC',
    text: '#B0124B',
  },
}

// label: 'right' | 'left' | 'above' | 'below'  (label side on the schematic)
export const STATIONS = [
  // ---------------- Purple Line (L1) : PCMC → Swargate ----------------
  { id: 'L1_PCMC', name: 'PCMC', full: 'PCMC Bhavan', lines: ['L1'], status: 'open', x: 500, y: 70, label: 'right', major: true },
  { id: 'L1_SANT_TUKARAM_NAGAR', name: 'Sant Tukaram Nagar', lines: ['L1'], status: 'open', x: 500, y: 115, label: 'left' },
  { id: 'L1_NASHIK_PHATA', name: 'Nashik Phata', full: 'Nashik Phata (Bhosari)', lines: ['L1'], status: 'open', x: 500, y: 160, label: 'right' },
  { id: 'L1_KASARWADI', name: 'Kasarwadi', lines: ['L1'], status: 'open', x: 500, y: 205, label: 'left' },
  { id: 'L1_PHUGEWADI', name: 'Phugewadi', lines: ['L1'], status: 'open', x: 500, y: 250, label: 'right' },
  { id: 'L1_DAPODI', name: 'Dapodi', lines: ['L1'], status: 'open', x: 500, y: 295, label: 'left' },
  { id: 'L1_BOPODI', name: 'Bopodi', lines: ['L1'], status: 'open', x: 500, y: 340, label: 'right' },
  { id: 'L1_KHADKI', name: 'Khadki', lines: ['L1'], status: 'open', x: 500, y: 385, label: 'left' },
  { id: 'L1_RANGE_HILL', name: 'Range Hill', lines: ['L1'], status: 'closed', x: 500, y: 430, label: 'right' },
  { id: 'L1_SHIVAJI_NAGAR', name: 'Shivaji Nagar', lines: ['L1'], status: 'open', x: 500, y: 475, label: 'left', major: true, interchanges: ['L3_SHIVAJI_NAGAR'] },
  { id: 'MM_DISTRICT_COURT', name: 'District Court', lines: ['L1', 'L2', 'L3'], status: 'open', x: 500, y: 600, label: 'hub', major: true, hub: true, officialIds: ['MM_DISTRICT_COURT', 'L3_DISTRICT_COURT'] },
  { id: 'L1_KASBA_PETH', name: 'Kasba Peth', lines: ['L1'], status: 'open', x: 500, y: 680, label: 'right' },
  { id: 'L1_MAHATMA_PHULE_MANDAI', name: 'Mandai', full: 'Mahatma Phule Mandai', lines: ['L1'], status: 'open', x: 500, y: 755, label: 'left', major: true },
  { id: 'L1_SWARGATE', name: 'Swargate', lines: ['L1'], status: 'open', x: 500, y: 830, label: 'right', major: true },

  // ---------------- Aqua Line (L2) : Vanaz → Ramwadi ----------------
  { id: 'L2_VANAZ', name: 'Vanaz', lines: ['L2'], status: 'open', x: 70, y: 600, label: 'above', major: true },
  { id: 'L2_ANAND_NAGAR', name: 'Anand Nagar', lines: ['L2'], status: 'open', x: 122, y: 600, label: 'below' },
  { id: 'L2_PAUD_PHATA', name: 'Paud Phata', lines: ['L2'], status: 'open', x: 174, y: 600, label: 'above' },
  { id: 'L2_SNDT_COLLEGE', name: 'S.N.D.T. College', lines: ['L2'], status: 'open', x: 226, y: 600, label: 'below' },
  { id: 'L2_GARWARE_COLLEGE', name: 'Garware College', lines: ['L2'], status: 'open', x: 278, y: 600, label: 'above' },
  { id: 'L2_DECCAN_GYMKHANA', name: 'Deccan Gymkhana', lines: ['L2'], status: 'open', x: 330, y: 600, label: 'below' },
  { id: 'L2_SAMBHAJI_UDYAN', name: 'Sambhaji Udyan', full: 'Chhatrapati Sambhaji Udyan', lines: ['L2'], status: 'open', x: 382, y: 600, label: 'above' },
  { id: 'L2_PMC', name: 'PMC', full: 'PMC Bhavan', lines: ['L2'], status: 'open', x: 434, y: 600, label: 'below', major: true },
  { id: 'L2_RTO_PUNE', name: 'RTO Pune', lines: ['L2'], status: 'open', x: 566, y: 600, label: 'above' },
  { id: 'L2_PUNE_RAILWAY_STATION', name: 'Pune Railway Station', lines: ['L2'], status: 'open', x: 628, y: 600, label: 'below', major: true },
  { id: 'L2_RUBY_HALL_CLINIC', name: 'Ruby Hall Clinic', lines: ['L2'], status: 'open', x: 690, y: 600, label: 'above' },
  { id: 'L2_BUND_GARDEN', name: 'Bund Garden', lines: ['L2'], status: 'open', x: 752, y: 600, label: 'below' },
  { id: 'L2_YERWADA', name: 'Yerwada', lines: ['L2'], status: 'open', x: 814, y: 600, label: 'above' },
  { id: 'L2_KALYANI_NAGAR', name: 'Kalyani Nagar', lines: ['L2'], status: 'open', x: 876, y: 600, label: 'below' },
  { id: 'L2_RAMWADI', name: 'Ramwadi', lines: ['L2'], status: 'open', x: 938, y: 600, label: 'below', major: true },

  // ---------------- Pink Line (L3) : Maan → District Court ----------------
  { id: 'L3_MAAN', name: 'Maan', lines: ['L3'], status: 'open', x: 80, y: 80, label: 'right', major: true },
  { id: 'L3_MAAN_MIDC_CIRCLE_PHASE_II', name: 'Maan MIDC', full: 'Maan – MIDC Circle, Phase II', lines: ['L3'], status: 'open', x: 99, y: 104, label: 'right' },
  { id: 'L3_MAAN_BUS_DEPOT', name: 'Maan Bus Depot', lines: ['L3'], status: 'open', x: 118, y: 127, label: 'right' },
  { id: 'L3_HINJAWADI_PHASE_II_CIRCLE_II', name: 'Hinjewadi Ph II', full: 'Hinjawadi Phase II – Circle II', lines: ['L3'], status: 'open', x: 137, y: 151, label: 'right' },
  { id: 'L3_HINJAWADI_PHASE_II_CIRCLE_I', name: 'Hinjewadi Ph II C1', full: 'Hinjawadi Phase II – Circle I', lines: ['L3'], status: 'open', x: 156, y: 175, label: 'right' },
  { id: 'L3_PADMABHUSHAN_CHOWK', name: 'Padmabhushan Chowk', lines: ['L3'], status: 'open', x: 175, y: 198, label: 'right' },
  { id: 'L3_SHREE_SHIV_CHHATRAPATI_SHIVAJI_MAHARAJ_CHOWK_HINJAWADI', name: 'Shivaji Chowk', full: 'Shree Shiv Chhatrapati Shivaji Maharaj Chowk, Hinjawadi', lines: ['L3'], status: 'open', x: 194, y: 222, label: 'right' },
  { id: 'L3_HINJAWADI_PHASE_I', name: 'Hinjewadi Ph I', full: 'Hinjawadi Phase I', lines: ['L3'], status: 'open', x: 213, y: 246, label: 'right', major: true, here: true },
  { id: 'L3_WAKAD_CHOWK', name: 'Wakad Chowk', lines: ['L3'], status: 'open', x: 232, y: 269, label: 'right', major: true },
  { id: 'L3_SHREE_SHIV_CHHATRAPATI_SPORTS_COMPLEX_MAHALUNGE', name: 'Sports Complex', full: 'Shree Shiv Chhatrapati Sports Complex, Mahalunge', lines: ['L3'], status: 'open', x: 251, y: 293, label: 'right' },
  { id: 'L3_MITCON_BALEWADI', name: 'Mitcon Balewadi', lines: ['L3'], status: 'open', x: 270, y: 317, label: 'right' },
  { id: 'L3_R_K_LAXMAN_MUSEUM_BALEWADI', name: 'R K Laxman Museum', full: 'R K Laxman Museum, Balewadi', lines: ['L3'], status: 'open', x: 289, y: 340, label: 'right' },
  { id: 'L3_BALEWADI_HIGH_STREET', name: 'Balewadi High St', full: 'Balewadi High Street', lines: ['L3'], status: 'open', x: 308, y: 364, label: 'left', major: true },
  { id: 'L3_BALEWADI_PHATA', name: 'Balewadi Phata', lines: ['L3'], status: 'open', x: 327, y: 388, label: 'left' },
  { id: 'L3_BANER_GAON', name: 'Baner Gaon', lines: ['L3'], status: 'closed', x: 346, y: 411, label: 'left', major: true },
  { id: 'L3_BANER_PASHAN_LINK_ROAD', name: 'Baner Pashan Link Rd', lines: ['L3'], status: 'closed', x: 365, y: 435, label: 'left' },
  { id: 'L3_AUNDH', name: 'Aundh', lines: ['L3'], status: 'open', x: 384, y: 459, label: 'left', major: true },
  { id: 'L3_SAKAL_NAGAR', name: 'Sakal Nagar', lines: ['L3'], status: 'open', x: 403, y: 482, label: 'left' },
  { id: 'L3_SAVITRIBAI_PHULE_PUNE_UNIVERSITY', name: 'SPPU', full: 'Savitribai Phule Pune University', lines: ['L3'], status: 'open', x: 422, y: 506, label: 'left', major: true },
  { id: 'L3_BHOSALE_NAGAR', name: 'Bhosale Nagar', lines: ['L3'], status: 'closed', x: 441, y: 530, label: 'left' },
  { id: 'L3_AGRICULTURE_COLLEGE', name: 'Agriculture College', lines: ['L3'], status: 'open', x: 460, y: 553, label: 'left', major: true },
  { id: 'L3_SHIVAJI_NAGAR', name: 'Shivaji Nagar (L3)', full: 'Shivaji Nagar — Line 3', lines: ['L3'], status: 'closed', x: 479, y: 577, label: 'left', major: true, interchanges: ['L1_SHIVAJI_NAGAR'] },
]

export const LINE_ORDER = {
  L1: [
    'L1_PCMC', 'L1_SANT_TUKARAM_NAGAR', 'L1_NASHIK_PHATA', 'L1_KASARWADI', 'L1_PHUGEWADI',
    'L1_DAPODI', 'L1_BOPODI', 'L1_KHADKI', 'L1_RANGE_HILL', 'L1_SHIVAJI_NAGAR', 'MM_DISTRICT_COURT',
    'L1_KASBA_PETH', 'L1_MAHATMA_PHULE_MANDAI', 'L1_SWARGATE',
  ],
  L2: [
    'L2_VANAZ', 'L2_ANAND_NAGAR', 'L2_PAUD_PHATA', 'L2_SNDT_COLLEGE', 'L2_GARWARE_COLLEGE',
    'L2_DECCAN_GYMKHANA', 'L2_SAMBHAJI_UDYAN', 'L2_PMC', 'MM_DISTRICT_COURT', 'L2_RTO_PUNE',
    'L2_PUNE_RAILWAY_STATION', 'L2_RUBY_HALL_CLINIC', 'L2_BUND_GARDEN', 'L2_YERWADA',
    'L2_KALYANI_NAGAR', 'L2_RAMWADI',
  ],
  L3: [
    'L3_MAAN', 'L3_MAAN_MIDC_CIRCLE_PHASE_II', 'L3_MAAN_BUS_DEPOT', 'L3_HINJAWADI_PHASE_II_CIRCLE_II',
    'L3_HINJAWADI_PHASE_II_CIRCLE_I', 'L3_PADMABHUSHAN_CHOWK',
    'L3_SHREE_SHIV_CHHATRAPATI_SHIVAJI_MAHARAJ_CHOWK_HINJAWADI', 'L3_HINJAWADI_PHASE_I',
    'L3_WAKAD_CHOWK', 'L3_SHREE_SHIV_CHHATRAPATI_SPORTS_COMPLEX_MAHALUNGE', 'L3_MITCON_BALEWADI',
    'L3_R_K_LAXMAN_MUSEUM_BALEWADI', 'L3_BALEWADI_HIGH_STREET', 'L3_BALEWADI_PHATA', 'L3_BANER_GAON',
    'L3_BANER_PASHAN_LINK_ROAD', 'L3_AUNDH', 'L3_SAKAL_NAGAR', 'L3_SAVITRIBAI_PHULE_PUNE_UNIVERSITY',
    'L3_BHOSALE_NAGAR', 'L3_AGRICULTURE_COLLEGE', 'L3_SHIVAJI_NAGAR', 'MM_DISTRICT_COURT',
  ],
}

export const STATION_BY_ID = Object.fromEntries(STATIONS.map((s) => [s.id, s]))

export const PLACES = [
  { id: 'dagdusheth', name: 'Dagdusheth Ganpati', area: 'Budhwar Peth', station: 'L1_MAHATMA_PHULE_MANDAI', walk: 7 },
  { id: 'laxmi', name: 'Laxmi Road', area: 'Sadashiv Peth', station: 'L1_MAHATMA_PHULE_MANDAI', walk: 5 },
  { id: 'hinjewadi', name: 'Hinjewadi IT Park', area: 'Phase I & II', station: 'L3_HINJAWADI_PHASE_I', walk: 4 },
  { id: 'sppu', name: 'SPPU', area: 'Ganeshkhind', station: 'L3_SAVITRIBAI_PHULE_PUNE_UNIVERSITY', walk: 3 },
  { id: 'fcroad', name: 'FC Road', area: 'Shivajinagar', station: 'L1_SHIVAJI_NAGAR', walk: 9 },
  { id: 'wada', name: 'Shaniwar Wada', area: 'Kasba Peth', station: 'L1_KASBA_PETH', walk: 6 },
  { id: 'swargate', name: 'Swargate Bus Stand', area: 'Swargate', station: 'L1_SWARGATE', walk: 2 },
]

export const DEMO_TRIP = {
  fromId: 'L3_HINJAWADI_PHASE_I',
  toId: 'L1_MAHATMA_PHULE_MANDAI',
  from: 'Hinjewadi Ph I',
  to: 'Mandai',
  toFull: 'Mahatma Phule Mandai',
  via: 'District Court',
  minutes: 36,
  stopsPink: 15,
  stopsPurple: 2,
  fare: { puneri: 49, maha: 10, total: 59 },
  walkToStation: 2,
  interchangeWalk: 2,
  destinationWalk: 7,
  steps: [
    { kind: 'walk', title: 'Walk to Hinjewadi Ph I', detail: '2 min · 120 m', icon: 'walk' },
    { kind: 'ride', line: 'L3', title: 'Pink Line towards District Court', detail: `15 stops · ~22 min`, icon: 'train', platform: 'Platform 1 · Civil Court (Down Line)' },
    { kind: 'transfer', title: 'Change at District Court', detail: '2 min walk · follow Purple Line signs', icon: 'transfer' },
    { kind: 'ride', line: 'L1', title: 'Purple Line towards Swargate', detail: '2 stops · ~8 min', icon: 'train', platform: 'Underground · Platform 1' },
    { kind: 'arrive', title: 'Arrive Mandai', detail: '7 min walk to Dagdusheth Ganpati', icon: 'walk' },
  ],
}

export const RECENT_TRIPS = [
  { id: 1, from: 'Hinjewadi Ph I', to: 'Mandai', when: 'Today · 08:14 AM', minutes: 36, fare: 59, line: 'L3' },
  { id: 2, from: 'Shivaji Nagar', to: 'Swargate', when: 'Yesterday · 06:48 PM', minutes: 18, fare: 20, line: 'L1' },
  { id: 3, from: 'Vanaz', to: 'Ramwadi', when: 'Mon · 09:22 AM', minutes: 31, fare: 25, line: 'L2' },
]

export const FARES = {
  puneri: { min: 12, max: 62, note: '₹12 min · ₹62 max' },
  maha: { min: 10, max: 35, note: '₹10 – ₹35' },
}

export const TICKETS = [
  {
    line: 'L3',
    from: 'Hinjewadi Ph I',
    to: 'District Court',
    fare: 49,
    validTill: '10:30 PM · 04 Dec',
    useAt: 'Hinjewadi Ph I · Gate 2 entry',
  },
  {
    line: 'L1',
    from: 'District Court',
    to: 'Mandai',
    fare: 10,
    validTill: '10:30 PM · 04 Dec',
    useAt: 'District Court · Purple Line entry',
  },
]
