// Greyhook Light — scenes.js (part 1)
// The three scenes: what is painted, what can be clicked, where Wren can
// walk, and what moves. Hotspots carry everything the cursor and the click
// handler need: a shape, a name, a verb label, and where Wren stands to use
// them (null = use from where she stands, for things far away like the ship).
import { SCENE_H, CANVAS_W, PALETTE as P } from './config.js';
import { paintCottage, paintCliff, paintLampRoom, paintWin, drawHero, drawGhost, drawGull, drawShip, drawBeam, drawGlint } from './art.js';

let backgrounds = null;

export function sceneBackgrounds() {
  if (!backgrounds) {
    backgrounds = {
      cottage: paintCottage(),
      cliff: paintCliff(),
      'lamp-room': paintLampRoom(),
      win: paintWin(),
    };
  }
  return backgrounds;
}

function rect(x, y, w, h) { return { kind: 'rect', x, y, w, h }; }
function circle(x, y, r) { return { kind: 'circle', x, y, r }; }

export const SCENES = {
  cottage: {
    name: "The Keeper's Cottage",
    band: { xMin: 60, xMax: 1220, yMin: 450, yMax: 570 },
    spawn: { x: 640, y: 530 },
    firstVisit: 'Home, for one more night. The stove, the logbook, the oil — everything Maren left me.',
    hotspots: [
      { id: 'stove', name: 'Stove', verb: 'use', verbLabel: 'Use the stove', shape: rect(120, 300, 150, 150), walkTo: { x: 300, y: 520 }, glint: { x: 195, y: 320 } },
      { id: 'logbook', name: 'Logbook', verb: 'use', verbLabel: 'Read the logbook', shape: rect(590, 390, 130, 45), walkTo: { x: 665, y: 505 }, glint: { x: 655, y: 385 } },
      { id: 'oil-can', name: 'Oil can', verb: 'take', verbLabel: 'Take the oil can', shape: rect(1020, 190, 70, 60), walkTo: { x: 1065, y: 500 }, glint: { x: 1056, y: 200 }, visible: (s) => !s.flags.oilTaken },
      { id: 'window', name: 'Window', verb: 'look', verbLabel: 'Look out at the sea', shape: rect(330, 110, 210, 200), walkTo: null, glint: { x: 435, y: 130 } },
      { id: 'chart', name: 'Chart', verb: 'look', verbLabel: 'Study the chart', shape: rect(600, 90, 150, 110), walkTo: null, glint: { x: 675, y: 100 } },
      { id: 'door', name: 'Door', verb: 'use', verbLabel: 'Step out to the cliff', shape: rect(1160, 190, 120, 290), walkTo: { x: 1150, y: 480 }, glint: { x: 1220, y: 210 }, exit: 'cliff' },
    ],
  },
  cliff: {
    name: 'The Cliff Path',
    band: { xMin: 60, xMax: 1220, yMin: 470, yMax: 570 },
    spawn: { x: 200, y: 540 },
    firstVisit: 'The wind off the sea, the lighthouse dark above me, and Maren waiting at the gate. As always.',
    hotspots: [
      { id: 'maren', name: 'Old Maren', verb: 'talk', verbLabel: 'Talk to Maren', shape: rect(296, 300, 140, 180), walkTo: { x: 440, y: 520 }, glint: { x: 366, y: 310 } },
      { id: 'nest', name: "Gull's nest", verb: 'take', verbLabel: "Look in the gull's nest", shape: rect(660, 460, 150, 105), walkTo: { x: 700, y: 545 }, glint: { x: 735, y: 465 } },
      { id: 'bell', name: 'Fog bell', verb: 'use', verbLabel: 'Ring the fog bell', shape: rect(118, 320, 76, 160), walkTo: { x: 210, y: 505 }, glint: { x: 157, y: 330 } },
      { id: 'tower-door', name: 'Lighthouse door', verb: 'use', verbLabel: 'Climb to the lamp room', shape: rect(876, 398, 48, 82), walkTo: { x: 900, y: 520 }, glint: { x: 900, y: 410 }, exit: 'lamp-room' },
      { id: 'ship', name: 'The ship', verb: 'look', verbLabel: 'Watch the ship', shape: 'ship', walkTo: null, glint: null },
      { id: 'cottage-door', name: 'Cottage path', verb: 'use', verbLabel: 'Walk back to the cottage', shape: rect(8, 520, 70, 60), walkTo: { x: 90, y: 545 }, glint: { x: 43, y: 530 }, exit: 'cottage' },
    ],
  },
  'lamp-room': {
    name: 'The Lamp Room',
    band: { xMin: 220, xMax: 1100, yMin: 480, yMax: 570 },
    spawn: { x: 640, y: 540 },
    firstVisit: 'The lamp room. The great lens hangs dark over everything, like a held breath.',
    hotspots: [
      { id: 'lens', name: 'Great lens', verb: 'use', verbLabel: 'Turn the great lens', shape: circle(640, 300, 132), walkTo: { x: 640, y: 520 }, glint: { x: 640, y: 168 } },
      { id: 'lamp', name: 'Lamp wick', verb: 'use', verbLabel: 'Tend the lamp', shape: rect(330, 340, 90, 100), walkTo: { x: 420, y: 520 }, glint: { x: 375, y: 345 } },
      { id: 'crank', name: 'Crank', verb: 'use', verbLabel: 'Work the crank', shape: rect(880, 360, 110, 80), walkTo: { x: 890, y: 520 }, glint: { x: 935, y: 365 } },
      { id: 'lamp-window', name: 'Window', verb: 'look', verbLabel: 'Look out at the sea', shape: rect(1010, 170, 150, 250), walkTo: null, glint: { x: 1085, y: 180 } },
      { id: 'stairs', name: 'Stairs down', verb: 'use', verbLabel: 'Climb down to the cliff', shape: rect(60, 520, 140, 80), walkTo: { x: 150, y: 555 }, glint: { x: 130, y: 530 }, exit: 'cliff' },
    ],
  },
};

// The ship's hotspot moves with the ship: a dark hull on the horizon.
// Kept in step with the drawn ship in drawCliffDynamic (430 + ship * 380).
export function shipHotspot(state) {
  const x = 430 + state.ship * 380;
  return { id: 'ship', name: 'The ship', verb: 'look', verbLabel: 'Watch the ship', shape: rect(x - 60, 330, 120, 46), walkTo: null, glint: null };
}

export function hotspotAt(sceneId, state, x, y) {
  const scene = SCENES[sceneId];
  for (const h of scene.hotspots) {
    if (h.visible && !h.visible(state)) continue;
    const shape = h.shape === 'ship' ? shipHotspot(state).shape : h.shape;
    if (shape.kind === 'rect' && x >= shape.x && x <= shape.x + shape.w && y >= shape.y && y <= shape.y + shape.h) {
      return h.shape === 'ship' ? shipHotspot(state) : h;
    }
    if (shape.kind === 'circle' && Math.hypot(x - shape.x, y - shape.y) <= shape.r) return h;
  }
  return null;
}

// Where the hero stands to use a hotspot, or null for far-away looks.
export function hotspotWalkTo(hotspot) {
  return hotspot.walkTo || null;
}

// ---- The living layer ----------------------------------------------------
// Draw the scene: its painted background, then everything that moves — the
// ship on the horizon, Maren, the gull, the beam, the hero, and the glints
// that mark what can be used. `view` carries { state, walker, t, shot }.
export function drawScene(ctx, sceneId, view) {
  const { state, walker, t } = view;
  const bg = sceneBackgrounds();
  ctx.drawImage(bg[sceneId], 0, 0);
  if (sceneId === 'cottage') drawCottageDynamic(ctx, state, walker, t);
  if (sceneId === 'cliff') drawCliffDynamic(ctx, state, walker, t);
  if (sceneId === 'lamp-room') drawLampRoomDynamic(ctx, state, walker, t);
  drawHero(ctx, walker.x, walker.y, walker.facing, walker.walkPhase, walker.walking);
  drawGlints(ctx, sceneId, state, t);
}

function drawCottageDynamic(ctx, state, walker, t) {
  // The stove's embers breathe: a slow flicker over the iron door.
  const flicker = 0.22 + 0.08 * Math.sin(t / 260) + 0.05 * Math.sin(t / 97);
  const g = ctx.createRadialGradient(195, 375, 4, 195, 375, 60);
  g.addColorStop(0, `rgba(255, 154, 60, ${flicker})`);
  g.addColorStop(1, 'rgba(255, 154, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(130, 310, 130, 130);
}

function drawCliffDynamic(ctx, state, walker, t) {
  // The ship, creeping in from the left as the night goes on — crossing the
  // moonlight road, clear of Maren's glow so she never hides it.
  const shipX = 430 + state.ship * 380;
  const shipY = 356;
  drawShip(ctx, shipX, shipY, 0.9 + state.ship * 0.5, state.won, t);
  // Maren, waiting at the gate, drifting a hand's breadth off the ground.
  drawGhost(ctx, 366, 470, t);
  // The gull on its nest — gone once the trade is made.
  if (!state.flags.crankTaken) drawGull(ctx, 735, 478, t);
  // The way back: a wooden signpost, cottage-wards.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(36, 520, 10, 60);
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(18, 516, 48, 20);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('COTTAGE', 22, 530);
}

function drawLampRoomDynamic(ctx, state, walker, t) {
  const f = state.flags;
  // The ship, small through the right-hand window.
  const shipX = 1060 + state.ship * 40;
  drawShip(ctx, shipX, 372, 0.55, state.won, t);
  // The fitted crank handle turns with the lens.
  if (f.crankInstalled) {
    ctx.save();
    ctx.translate(935, 396);
    ctx.rotate(state.lensAngle * 2);
    ctx.strokeStyle = '#c9a13a';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(-6, -46, 12, 12);
    ctx.restore();
  }
  // The wick's flame, once lit, with the lens glowing around it.
  if (f.wickLit) {
    const flicker = 1 + 0.12 * Math.sin(t / 180) + 0.08 * Math.sin(t / 71);
    ctx.fillStyle = 'rgba(255, 207, 110, 0.25)';
    ctx.beginPath(); ctx.arc(640, 300, 126, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.ellipse(375, 340, 7 * flicker, 12 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcf6e';
    ctx.beginPath();
    ctx.ellipse(375, 343, 3.5 * flicker, 6 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    // The beam, out through the glass, at the angle the puzzles have set.
    drawBeam(ctx, 640, 300, state.beamAngle, f.bearingSet ? 1 : 0.55);
  }
}

function drawGlints(ctx, sceneId, state, t) {
  const scene = SCENES[sceneId];
  for (const h of scene.hotspots) {
    if (h.visible && !h.visible(state)) continue;
    if (!h.glint) continue;
    drawGlint(ctx, h.glint.x, h.glint.y, t, 1400);
  }
}

// The title line at the top of the scene, and the ship's clock: a thin bar
// under it showing how close the ship has come.
export function drawSceneChrome(ctx, sceneId, state) {
  const scene = SCENES[sceneId];
  ctx.fillStyle = 'rgba(10, 14, 24, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, 34);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(scene.name, 16, 22);
  // The ship's approach, as a thin bar: the night's clock, always visible.
  const barX = CANVAS_W - 320;
  ctx.fillStyle = 'rgba(244, 234, 210, 0.25)';
  ctx.fillRect(barX, 12, 220, 8);
  ctx.fillStyle = state.ship > 0.67 ? '#ff6b5e' : '#f2b25c';
  ctx.fillRect(barX, 12, 220 * state.ship, 8);
  ctx.strokeStyle = 'rgba(244, 234, 210, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, 12, 220, 8);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(state.time < state.bellUntil ? 'THE BELL ECHOES — THE SHIP HOLDS' : 'THE SHIP APPROACHES', barX, 32);
  ctx.fillText('THE SHIP', barX - 62, 20);
}
