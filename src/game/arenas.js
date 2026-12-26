export const ARENA_WIDTH = 960;
export const ARENA_HEIGHT = 480;
export const GROUND_Y = 408;

export const HAZARD_TYPES = {
  rampL: { id: 'rampL', name: 'Left Ramp', w: 120, h: 46, color: '#64748B' },
  rampR: { id: 'rampR', name: 'Right Ramp', w: 120, h: 46, color: '#64748B' },
  bounce: { id: 'bounce', name: 'Bounce Pad', w: 84, h: 16, color: '#38BDF8' },
  spikes: { id: 'spikes', name: 'Floor Spikes', w: 96, h: 20, color: '#DC4C3E' },
  bumper: { id: 'bumper', name: 'Pin Bumper', w: 38, h: 38, color: '#F59E0B' },
};

export const PRESET_ARENAS = [
  {
    id: 'flat',
    name: 'Scrapyard Flat',
    bgTop: '#23262C',
    bgBot: '#181A1F',
    accent: '#F59E0B',
    hazards: [],
  },
  {
    id: 'ramps',
    name: 'Twin Ramps',
    bgTop: '#27292E',
    bgBot: '#17191D',
    accent: '#38BDF8',
    hazards: [
      { id: 'h1', type: 'rampL', x: 250, y: GROUND_Y },
      { id: 'h2', type: 'rampR', x: 710, y: GROUND_Y },
    ],
  },
  {
    id: 'spikes',
    name: 'Spike Pit',
    bgTop: '#2B2020',
    bgBot: '#181314',
    accent: '#EF4444',
    hazards: [
      { id: 'h1', type: 'spikes', x: 480, y: GROUND_Y },
      { id: 'h2', type: 'bounce', x: 220, y: GROUND_Y },
      { id: 'h3', type: 'bounce', x: 740, y: GROUND_Y },
    ],
  },
  {
    id: 'dome',
    name: 'Bounce Dome',
    bgTop: '#1D2430',
    bgBot: '#12161E',
    accent: '#22C55E',
    hazards: [
      { id: 'h1', type: 'bounce', x: 480, y: GROUND_Y },
      { id: 'h2', type: 'bumper', x: 300, y: 270 },
      { id: 'h3', type: 'bumper', x: 660, y: 270 },
    ],
  },
];

export function getArenaById(id, customArenas = []) {
  return [...PRESET_ARENAS, ...(customArenas || [])].find((a) => a.id === id) || PRESET_ARENAS[0];
}
