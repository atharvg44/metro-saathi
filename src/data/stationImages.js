// The five station-board images, lowest level to highest, exactly as provided.
// Routes are normalized (0..1) overlays drawn on top of the real board image.
export const STATION_LEVELS = [
  {
    id: 'L1',
    short: 'Basement',
    label: 'Basement · Purple Line',
    image: '/station/01-basement.jpeg',
    dest: 'Purple platform',
    route: [[0.78, 0.43], [0.78, 0.47], [0.58, 0.47], [0.58, 0.43]],
    stepFreeRoute: [[0.8, 0.43], [0.8, 0.47], [0.58, 0.47], [0.58, 0.43]],
  },
  {
    id: 'L2',
    short: 'Concourse',
    label: 'Concourse · fare gates',
    image: '/station/02-concourse.jpeg',
    dest: 'Fare gates / concourse',
    route: [[0.38, 0.55], [0.48, 0.55], [0.6, 0.52], [0.7, 0.47]],
    stepFreeRoute: [[0.38, 0.58], [0.5, 0.58], [0.62, 0.52], [0.7, 0.47]],
  },
  {
    id: 'L3',
    short: 'Street',
    label: 'Street level',
    image: '/station/03-street.jpeg',
    dest: 'Street / exits',
    route: [[0.5, 0.68], [0.5, 0.56], [0.62, 0.48]],
    stepFreeRoute: [[0.55, 0.68], [0.55, 0.56], [0.65, 0.48]],
  },
  {
    id: 'L4',
    short: 'Upper',
    label: 'Upper concourse',
    image: '/station/04-upper.jpeg',
    dest: 'Upper concourse',
    route: [[0.4, 0.58], [0.54, 0.58], [0.66, 0.49]],
    stepFreeRoute: [[0.45, 0.6], [0.56, 0.6], [0.66, 0.49]],
  },
  {
    id: 'L5',
    short: 'Pink bridge',
    label: 'Pink Line bridge',
    image: '/station/05-pink-bridge.jpeg',
    dest: 'Pink Line bridge',
    route: [[0.55, 0.35], [0.55, 0.55], [0.4, 0.55], [0.2, 0.55]],
    stepFreeRoute: [[0.55, 0.38], [0.55, 0.57], [0.4, 0.57], [0.2, 0.57]],
  },
]
