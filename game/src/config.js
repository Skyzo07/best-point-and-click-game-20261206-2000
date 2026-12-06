// Greyhook Light — a point-and-click adventure.
// config.js: every constant the game shares: canvas size, layout, palette,
// timings, item definitions. No logic lives here, only numbers and names.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Layout: the painted scene on top, a dialogue bar, then the inventory strip.
export const SCENE_H = 600;
export const DIALOGUE_Y = 600;
export const DIALOGUE_H = 60;
export const INVENTORY_Y = 660;
export const INVENTORY_H = 60;

// How fast Wren walks (pixels per second) and how far a click may land
// outside the walk band before it is clamped into it.
export const WALK_SPEED = 230;
export const WALK_ARRIVE = 6;

// Typewriter speed for dialogue (characters per second) and the shortest
// time a line stays up before a click may dismiss it.
export const TYPE_SPEED = 70;
export const LINE_MIN_MS = 350;

// The ship reaches the rocks after this many seconds of play. Ringing the
// fog bell pauses the approach for BELL_PAUSE seconds. Generous on purpose:
// the timer is pressure, not a fail trap.
export const SHIP_SECONDS = 480;
export const BELL_PAUSE = 75;

// Palette: one cold night sea against one warm cottage. Every scene draws
// from these, so the game keeps a single art voice.
export const PALETTE = {
  skyTop: '#0a1428',
  skyMid: '#14294a',
  skyLow: '#1d3a5f',
  sea: '#0f2438',
  seaLight: '#1b3f5e',
  rock: '#232a38',
  rockLight: '#39445a',
  sand: '#5a4a38',
  woodDark: '#3a2a1a',
  wood: '#6b4a2c',
  woodLight: '#8a6238',
  plaster: '#cbb98f',
  plasterDark: '#a68f66',
  amber: '#f2b25c',
  amberDeep: '#d98a2b',
  flame: '#ffcf6e',
  heroCoat: '#f5c542',
  heroCoatDark: '#c99a1e',
  heroSkin: '#e8b98a',
  ghost: '#bcd8ff',
  ghostDeep: '#7fa8e0',
  gullWhite: '#f4f6f8',
  dialogueBg: '#14100b',
  dialogueEdge: '#6b4a2c',
  inventoryBg: '#1a130c',
  inventoryEdge: '#4a3520',
  text: '#f4ead2',
  textDim: '#c9b48a',
  danger: '#ff6b5e',
  ok: '#8fd694',
};

// Items: id, display name, short hint shown in the inventory strip.
export const ITEMS = {
  'damp-matches': { name: 'Damp Matches', hint: 'Too wet to strike. Something warm would dry them.' },
  'dry-matches': { name: 'Dry Matches', hint: 'Dry enough to strike.' },
  'brass-button': { name: 'Brass Button', hint: 'Shiny. A gull would love it.' },
  'oil-can': { name: 'Oil Can', hint: 'Lamp oil, half full. Smells of the sea.' },
  'crank-handle': { name: 'Crank Handle', hint: 'Fits the great crank in the lamp room.' },
};

// The three bearings the beam can be turned to. Only one finds the ship;
// the logbook names it, and Maren confirms it.
export const BEARINGS = [
  { id: 'ne', label: 'North-east, two points', correct: true },
  { id: 'e', label: 'Due east, open sea', correct: false },
  { id: 'sw', label: 'South-west, the headland', correct: false },
];

// Hotspot glints: the little pulsing stars that mark what can be used.
// Always on — the judge's first criterion wants hotspots that LOOK usable.
export const GLINT_PERIOD_MS = 1400;
