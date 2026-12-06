// Greyhook Light — art.js (part 1)
// Every pixel of the game is drawn here, in code: no image files, no network.
// Static scenery is painted once per scene onto an offscreen canvas; the
// render loop draws that, then the living layer (hero, ghost, gull, ship,
// beam, glints) on top, so the painted look stays cheap to animate.
import { CANVAS_W, SCENE_H, PALETTE as P } from './config.js';

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function sky(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, P.skyTop);
  g.addColorStop(0.55, P.skyMid);
  g.addColorStop(1, P.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function stars(ctx, n, yMax, seed) {
  // Fixed pseudo-random stars: the same seed paints the same sky every run,
  // so screenshots are deterministic.
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < n; i += 1) {
    const x = rnd() * CANVAS_W;
    const y = rnd() * yMax;
    const r = 0.6 + rnd() * 1.4;
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    ctx.fillStyle = '#dfe9ff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(240, 236, 210, 0.5)');
  g.addColorStop(1, 'rgba(240, 236, 210, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0ecd2';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 185, 160, 0.6)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, yTop, yBottom) {
  const g = ctx.createLinearGradient(0, yTop, 0, yBottom);
  g.addColorStop(0, P.seaLight);
  g.addColorStop(1, P.sea);
  ctx.fillStyle = g;
  ctx.fillRect(0, yTop, CANVAS_W, yBottom - yTop);
  // Moonlight road on the water.
  ctx.fillStyle = 'rgba(240, 236, 210, 0.10)';
  for (let i = 0; i < 7; i += 1) {
    const y = yTop + 8 + i * ((yBottom - yTop - 16) / 7);
    const w = 90 + i * 26;
    ctx.fillRect(640 - w / 2 + (i % 2) * 14 - 7, y, w, 3);
  }
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 300, 260, 640, 300, 780);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
}

function grain(ctx, seed) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = rnd() > 0.5 ? '#fff' : '#000';
    ctx.fillRect(rnd() * CANVAS_W, rnd() * SCENE_H, 1.4, 1.4);
  }
  ctx.globalAlpha = 1;
}

// ---- The keeper's cottage (scene 1) -------------------------------------
// Warm amber interior against the cold night outside the window. Focal point:
// the stove's glow on the left, the logbook on the table in the middle.
export function paintCottage() {
  const c = makeCanvas(CANVAS_W, SCENE_H);
  const ctx = c.getContext('2d');
  // Plaster walls and plank floor.
  ctx.fillStyle = P.plaster;
  ctx.fillRect(0, 0, CANVAS_W, 430);
  ctx.fillStyle = P.plasterDark;
  for (let y = 60; y < 430; y += 74) ctx.fillRect(0, y, CANVAS_W, 3);
  ctx.fillStyle = P.wood;
  ctx.fillRect(0, 430, CANVAS_W, 170);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < CANVAS_W; x += 128) ctx.fillRect(x, 430, 3, 170);
  for (let y = 452; y < 600; y += 34) ctx.fillRect(0, y, CANVAS_W, 2);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(0, 424, CANVAS_W, 8);
  // Window: night sea framed in wood, the ship a dark smudge far out.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(330, 110, 210, 200);
  ctx.fillStyle = P.skyMid;
  ctx.fillRect(344, 124, 182, 172);
  ctx.fillStyle = P.sea;
  ctx.fillRect(344, 232, 182, 64);
  ctx.fillStyle = '#0a1428';
  ctx.beginPath();
  ctx.moveTo(400, 252); ctx.lineTo(430, 252); ctx.lineTo(424, 240);
  ctx.lineTo(418, 252); ctx.lineTo(412, 238); ctx.lineTo(406, 252);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(428, 124, 8, 172);
  ctx.fillRect(344, 202, 182, 8);
  // Framed chart of the headland on the wall.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(600, 90, 150, 110);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(608, 98, 134, 94);
  ctx.strokeStyle = '#5a4a38';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(620, 180); ctx.quadraticCurveTo(660, 130, 720, 150);
  ctx.quadraticCurveTo(735, 160, 728, 182);
  ctx.stroke();
  ctx.fillStyle = '#5a4a38';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('GREYHOOK', 632, 122);
  // Hanging lamp, unlit, swaying still.
  ctx.strokeStyle = '#2a2016';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(880, 0); ctx.lineTo(880, 66); ctx.stroke();
  ctx.fillStyle = '#2a2016';
  ctx.beginPath(); ctx.moveTo(856, 66); ctx.lineTo(904, 66); ctx.lineTo(892, 104); ctx.lineTo(868, 104); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255, 207, 110, 0.12)';
  ctx.beginPath(); ctx.arc(880, 96, 26, 0, Math.PI * 2); ctx.fill();
  // The stove: black iron, a round door, a pipe up into the dark.
  const stoveGlow = ctx.createRadialGradient(190, 400, 10, 190, 400, 190);
  stoveGlow.addColorStop(0, 'rgba(242, 178, 92, 0.34)');
  stoveGlow.addColorStop(1, 'rgba(242, 178, 92, 0)');
  ctx.fillStyle = stoveGlow;
  ctx.fillRect(0, 220, 380, 380);
  ctx.fillStyle = '#1c1a18';
  ctx.fillRect(120, 300, 150, 150);
  ctx.fillRect(178, 250, 34, 52);
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(128, 308, 134, 134);
  ctx.strokeStyle = '#0c0a09';
  ctx.lineWidth = 4;
  ctx.strokeRect(128, 308, 134, 134);
  ctx.fillStyle = '#3d3833';
  ctx.beginPath(); ctx.arc(195, 375, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath(); ctx.arc(195, 375, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath(); ctx.arc(195, 375, 6, 0, Math.PI * 2); ctx.fill();
  // Table with the logbook, a mug, and a candle.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(540, 430, 260, 16);
  ctx.fillRect(560, 446, 14, 120);
  ctx.fillRect(766, 446, 14, 120);
  ctx.fillStyle = P.woodLight;
  ctx.fillRect(540, 426, 260, 8);
  ctx.fillStyle = '#7a2e2e';
  ctx.fillRect(596, 396, 118, 34);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(602, 400, 106, 26);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(610, 408 + i * 5); ctx.lineTo(700, 408 + i * 5); ctx.stroke();
  }
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(736, 402, 26, 24);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(740, 394, 18, 10);
  ctx.fillStyle = '#f2b25c';
  ctx.fillRect(560, 402, 8, 24);
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath(); ctx.arc(564, 398, 4, 0, Math.PI * 2); ctx.fill();
  // Shelf with the oil can, a jar, and a coiled rope.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(1010, 250, 190, 12);
  ctx.fillStyle = P.woodLight;
  ctx.fillRect(1010, 246, 190, 6);
  ctx.fillStyle = '#4a5a6a';
  ctx.fillRect(1030, 196, 52, 50);
  ctx.fillStyle = '#6a7a8a';
  ctx.fillRect(1030, 196, 52, 10);
  ctx.fillStyle = '#8a6238';
  ctx.beginPath(); ctx.arc(1150, 222, 22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4a2c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1150, 222, 15, 0, Math.PI * 2); ctx.stroke();
  // The door out to the cliff path, right edge.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(1160, 190, 120, 290);
  ctx.fillStyle = P.wood;
  ctx.fillRect(1170, 200, 100, 280);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 250; y < 480; y += 56) ctx.fillRect(1170, y, 100, 3);
  ctx.fillStyle = P.amber;
  ctx.beginPath(); ctx.arc(1188, 340, 7, 0, Math.PI * 2); ctx.fill();
  // Rug under the table.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath(); ctx.ellipse(670, 545, 150, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a64a3a';
  ctx.beginPath(); ctx.ellipse(670, 545, 110, 18, 0, 0, Math.PI * 2); ctx.fill();
  vignette(ctx);
  grain(ctx, 12345);
  return c;
}

// ---- The cliff path (scene 2) -------------------------------------------
// The postcard shot: night sky, the sea, the lighthouse itself as the focal
// point, the ship a small dark shape on the horizon. Maren waits at the gate.
export function paintCliff() {
  const c = makeCanvas(CANVAS_W, SCENE_H);
  const ctx = c.getContext('2d');
  sky(ctx, CANVAS_W, 340);
  stars(ctx, 130, 300, 777);
  moon(ctx, 190, 92, 30);
  sea(ctx, 330, 440);
  // Headland silhouette across the bay, left.
  ctx.fillStyle = '#0c1a2c';
  ctx.beginPath();
  ctx.moveTo(0, 340);
  ctx.quadraticCurveTo(140, 300, 300, 330);
  ctx.quadraticCurveTo(380, 348, 420, 340);
  ctx.lineTo(420, 380); ctx.lineTo(0, 380);
  ctx.closePath(); ctx.fill();
  // The lighthouse: grey stone, dark gallery, the lamp room on top.
  const tx = 900;
  ctx.fillStyle = '#2c3442';
  ctx.beginPath();
  ctx.moveTo(tx - 52, 480); ctx.lineTo(tx - 34, 96); ctx.lineTo(tx + 34, 96); ctx.lineTo(tx + 52, 480);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(tx - 52, 480); ctx.lineTo(tx - 34, 96); ctx.lineTo(tx - 6, 96); ctx.lineTo(tx - 16, 480);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c222c';
  ctx.fillRect(tx - 46, 300, 92, 18);
  ctx.fillRect(tx - 42, 200, 84, 16);
  // Gallery + lamp room: dark glass, no light yet.
  ctx.fillStyle = '#161c26';
  ctx.fillRect(tx - 44, 66, 88, 34);
  ctx.fillStyle = '#0a0f18';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(tx - 40 + i * 22, 70, 16, 26);
  ctx.fillStyle = '#232c3c';
  ctx.beginPath();
  ctx.moveTo(tx - 50, 66); ctx.lineTo(tx, 34); ctx.lineTo(tx + 50, 66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.amber;
  ctx.beginPath(); ctx.arc(tx, 30, 4, 0, Math.PI * 2); ctx.fill();
  // The door at the tower's foot.
  ctx.fillStyle = '#14100b';
  ctx.beginPath();
  ctx.moveTo(tx - 22, 480); ctx.lineTo(tx - 22, 420);
  ctx.quadraticCurveTo(tx, 398, tx + 22, 420); ctx.lineTo(tx + 22, 480);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.amber;
  ctx.beginPath(); ctx.arc(tx + 12, 452, 4, 0, Math.PI * 2); ctx.fill();
  // The cliff: dark rock falling to the sea, a worn path across it.
  ctx.fillStyle = P.rock;
  ctx.beginPath();
  ctx.moveTo(0, 600); ctx.lineTo(0, 470);
  ctx.quadraticCurveTo(320, 430, 640, 460);
  ctx.quadraticCurveTo(980, 490, 1280, 450);
  ctx.lineTo(1280, 600);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.rockLight;
  ctx.beginPath();
  ctx.moveTo(0, 600); ctx.lineTo(0, 540);
  ctx.quadraticCurveTo(400, 500, 800, 530);
  ctx.quadraticCurveTo(1080, 550, 1280, 520);
  ctx.lineTo(1280, 600);
  ctx.closePath(); ctx.fill();
  // The path: pale worn stones from the cottage to the tower.
  ctx.fillStyle = '#6a6252';
  ctx.beginPath();
  ctx.moveTo(60, 600);
  ctx.quadraticCurveTo(300, 500, 640, 520);
  ctx.quadraticCurveTo(860, 532, 920, 480);
  ctx.lineTo(960, 480); ctx.lineTo(980, 600);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let i = 0; i < 26; i += 1) {
    const t = i / 26;
    const x = 90 + t * 840;
    const y = 585 - Math.sin(t * Math.PI) * 62 + (i % 3) * 8;
    ctx.beginPath(); ctx.ellipse(x, y, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // The gate where Maren waits: two posts, a low arch, sea-grass.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(300, 330, 12, 130);
  ctx.fillRect(420, 330, 12, 130);
  ctx.fillRect(296, 326, 140, 10);
  ctx.strokeStyle = '#3f6a3a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) {
    const x = 40 + i * 26;
    ctx.beginPath(); ctx.moveTo(x, 600); ctx.quadraticCurveTo(x + 8, 540, x + 2, 512); ctx.stroke();
  }
  for (let i = 0; i < 7; i += 1) {
    const x = 1080 + i * 26;
    ctx.beginPath(); ctx.moveTo(x, 600); ctx.quadraticCurveTo(x + 8, 546, x + 2, 520); ctx.stroke();
  }
  // The fog bell on its post, left.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(150, 330, 14, 150);
  ctx.fillRect(120, 326, 74, 10);
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.moveTo(137, 336); ctx.lineTo(177, 336); ctx.lineTo(188, 372); ctx.lineTo(126, 372);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath(); ctx.arc(157, 372, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a13a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(157, 336); ctx.lineTo(157, 330); ctx.stroke();
  // The nest rock, right of the path: a boulder with a twig nest on top.
  ctx.fillStyle = '#2a3040';
  ctx.beginPath();
  ctx.moveTo(660, 560);
  ctx.quadraticCurveTo(660, 480, 720, 470);
  ctx.quadraticCurveTo(790, 462, 806, 520);
  ctx.quadraticCurveTo(812, 560, 780, 566);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#39445a';
  ctx.beginPath();
  ctx.moveTo(690, 500);
  ctx.quadraticCurveTo(720, 470, 770, 482);
  ctx.quadraticCurveTo(760, 500, 720, 506);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b4a2c';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(700 + i * 12, 478 + (i % 2) * 4);
    ctx.quadraticCurveTo(730, 468, 760 - i * 6, 480);
    ctx.stroke();
  }
  vignette(ctx);
  grain(ctx, 555);
  return c;
}

// ---- The lamp room (scene 3) --------------------------------------------
// Round stone room at the top of the tower. Focal point: the great lens,
// dark and still until the puzzles wake it.
export function paintLampRoom() {
  const c = makeCanvas(CANVAS_W, SCENE_H);
  const ctx = c.getContext('2d');
  // Curved stone walls.
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#2c3442');
  g.addColorStop(1, '#1a2130');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 40; y < SCENE_H; y += 86) ctx.fillRect(0, y, CANVAS_W, 3);
  for (let x = 90; x < CANVAS_W; x += 180) ctx.fillRect(x, 0, 3, SCENE_H);
  // Arched windows, left and right, on the night sea.
  for (const wx of [120, 1010]) {
    ctx.fillStyle = '#0a0f18';
    ctx.beginPath();
    ctx.moveTo(wx, 420); ctx.lineTo(wx, 180);
    ctx.quadraticCurveTo(wx + 75, 100, wx + 150, 180); ctx.lineTo(wx + 150, 420);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.skyMid;
    ctx.beginPath();
    ctx.moveTo(wx + 10, 410); ctx.lineTo(wx + 10, 186);
    ctx.quadraticCurveTo(wx + 75, 116, wx + 140, 186); ctx.lineTo(wx + 140, 410);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.sea;
    ctx.fillRect(wx + 10, 330, 130, 80);
    ctx.fillStyle = '#dfe9ff';
    ctx.beginPath(); ctx.arc(wx + 40, 180, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(wx + 110, 150, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0a0f18';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(wx + 75, 116); ctx.lineTo(wx + 75, 410); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx + 10, 280); ctx.lineTo(wx + 140, 280); ctx.stroke();
  }
  // Stone floor.
  ctx.fillStyle = '#232c3c';
  ctx.fillRect(0, 470, CANVAS_W, 130);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  for (let x = 0; x < CANVAS_W; x += 160) ctx.fillRect(x, 470, 3, 130);
  ctx.fillRect(0, 530, CANVAS_W, 3);
  // The great lens: brass frame, dark glass panels, on a stone plinth.
  ctx.fillStyle = '#39445a';
  ctx.fillRect(520, 440, 240, 40);
  ctx.fillStyle = '#2c3442';
  ctx.fillRect(508, 470, 264, 14);
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(640, 300, 128, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#0d1522';
  ctx.beginPath(); ctx.arc(640, 300, 122, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(188, 216, 255, 0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(640, 300);
    ctx.lineTo(640 + Math.cos(a) * 122, 300 + Math.sin(a) * 122);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(640, 300, 74, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(640, 300, 36, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(188, 216, 255, 0.10)';
  ctx.beginPath(); ctx.arc(640, 300, 122, -2.4, -1.2); ctx.lineTo(640, 300); ctx.closePath(); ctx.fill();
  // The wick lamp on its stand, left of the lens.
  ctx.fillStyle = '#2c3442';
  ctx.fillRect(330, 420, 90, 14);
  ctx.fillRect(368, 380, 14, 42);
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath(); ctx.ellipse(375, 372, 34, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(371, 348, 8, 14);
  // The crank socket and gear, right of the lens.
  ctx.fillStyle = '#2c3442';
  ctx.fillRect(880, 420, 110, 14);
  ctx.fillStyle = '#4a5568';
  ctx.beginPath(); ctx.arc(935, 396, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#232c3c';
  ctx.beginPath(); ctx.arc(935, 396, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(928, 389, 14, 14);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(935 + Math.cos(a) * 30 - 4, 396 + Math.sin(a) * 30 - 4, 8, 8);
  }
  // Stairs down, bottom left: the way back to the cliff.
  ctx.fillStyle = '#14100b';
  ctx.beginPath();
  ctx.moveTo(60, 600); ctx.lineTo(200, 600); ctx.lineTo(200, 520); ctx.lineTo(60, 560);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(70 + i * 32, 596 - i * 12, 28, 4);
  vignette(ctx);
  grain(ctx, 999);
  return c;
}

// ---- Living things: hero, ghost, gull, ship, beam ------------------------
// Wren, the keeper: a yellow hooded raincoat, readable at a glance by
// silhouette — the only warm yellow in a cold blue night.
export function drawHero(ctx, x, y, facing, walkPhase, walking) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  const swing = walking ? Math.sin(walkPhase * Math.PI * 2) * 7 : 0;
  const bob = walking ? Math.abs(Math.sin(walkPhase * Math.PI * 2)) * -3 : 0;
  // Legs: dark boots, alternating while walking.
  ctx.fillStyle = '#2a2620';
  ctx.fillRect(-12 + swing, -26, 10, 26);
  ctx.fillRect(2 - swing, -26, 10, 26);
  // Coat: a warm yellow bell shape.
  ctx.fillStyle = P.heroCoat;
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.quadraticCurveTo(-20, -62, -8, -66);
  ctx.lineTo(8, -66);
  ctx.quadraticCurveTo(20, -62, 16, -24);
  ctx.quadraticCurveTo(0, -18, -16, -24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.heroCoatDark;
  ctx.fillRect(-16, -30, 32, 4);
  // Hood + face in shadow.
  ctx.fillStyle = P.heroCoat;
  ctx.beginPath(); ctx.arc(0, -74, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(3, -74, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.heroSkin;
  ctx.beginPath(); ctx.arc(4, -74, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1a18';
  ctx.beginPath(); ctx.arc(6, -76, 1.4, 0, Math.PI * 2); ctx.fill();
  // Backpack and a hand lamp that swings as she walks.
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(-24, -58, 8, 18);
  ctx.strokeStyle = '#2a2016';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(14, -46); ctx.lineTo(20 + swing * 0.4, -34); ctx.stroke();
  ctx.fillStyle = P.amber;
  ctx.beginPath(); ctx.arc(20 + swing * 0.4, -32, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Old Maren's ghost: pale blue, translucent, drifting a hand's breadth above
// the ground. She never walks — she waits, and she remembers.
export function drawGhost(ctx, x, y, t) {
  const float = Math.sin(t / 900) * 5;
  ctx.save();
  ctx.translate(x, y + float);
  ctx.globalAlpha = 0.88;
  const glow = ctx.createRadialGradient(0, -50, 6, 0, -50, 90);
  glow.addColorStop(0, 'rgba(188, 216, 255, 0.30)');
  glow.addColorStop(1, 'rgba(188, 216, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-90, -140, 180, 180);
  ctx.fillStyle = P.ghost;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-34, -70, -14, -92);
  ctx.lineTo(14, -92);
  ctx.quadraticCurveTo(34, -70, 26, 0);
  ctx.quadraticCurveTo(12, 8, 0, 0);
  ctx.quadraticCurveTo(-12, 8, -26, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.ghostDeep;
  ctx.beginPath(); ctx.arc(0, -102, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.ghost;
  ctx.beginPath(); ctx.arc(0, -102, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2a44';
  ctx.beginPath(); ctx.arc(-4, -104, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -104, 1.6, 0, Math.PI * 2); ctx.fill();
  // Hair falling past her shoulders.
  ctx.fillStyle = P.ghostDeep;
  ctx.beginPath();
  ctx.moveTo(-12, -108);
  ctx.quadraticCurveTo(-20, -80, -14, -66);
  ctx.lineTo(-8, -88);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -108);
  ctx.quadraticCurveTo(20, -80, 14, -66);
  ctx.lineTo(8, -88);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// The gull on the nest: white, stubborn, and very fond of shiny things.
export function drawGull(ctx, x, y, t) {
  const bob = Math.sin(t / 500) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 2, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.gullWhite;
  ctx.beginPath(); ctx.ellipse(0, -12, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(16, -26, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath(); ctx.moveTo(24, -27); ctx.lineTo(32, -24); ctx.lineTo(24, -22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c1a18';
  ctx.beginPath(); ctx.arc(18, -28, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8dee6';
  ctx.beginPath(); ctx.ellipse(-4, -14, 14, 7, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-6, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(4, 2); ctx.stroke();
  ctx.restore();
}

// The ship on the horizon: a dark hull, two masts, a wisp of smoke. It
// creeps closer as shipProgress grows, and turns away when the beam finds it.
export function drawShip(ctx, x, y, scale, turning, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (turning) ctx.rotate(-0.12);
  ctx.fillStyle = 'rgba(240, 236, 210, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 14, 60, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a0f18';
  ctx.beginPath();
  ctx.moveTo(-52, 0); ctx.lineTo(52, 0); ctx.lineTo(40, 14); ctx.lineTo(-40, 14);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-8, -34, 4, 34);
  ctx.fillRect(18, -28, 4, 28);
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath();
  ctx.moveTo(-6, -34); ctx.lineTo(16, -30); ctx.lineTo(-6, -6);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, -28); ctx.lineTo(38, -24); ctx.lineTo(20, -6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(200, 200, 200, 0.25)';
  const puff = (t / 900) % 1;
  ctx.beginPath(); ctx.arc(30 + puff * 20, -40 - puff * 14, 4 + puff * 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The beam: a wedge of warm light from the lens. Angle in radians, 0 = east.
export function drawBeam(ctx, x, y, angle, strength) {
  if (strength <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, 700, 0);
  g.addColorStop(0, `rgba(255, 207, 110, ${0.55 * strength})`);
  g.addColorStop(1, 'rgba(255, 207, 110, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(700, -90);
  ctx.lineTo(700, 90);
  ctx.lineTo(0, 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255, 240, 190, ${0.5 * strength})`;
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.lineTo(700, -26);
  ctx.lineTo(700, 26);
  ctx.lineTo(0, 3);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---- Inventory icons (drawn, not images) --------------------------------
export function drawItemIcon(ctx, itemId, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 44;
  ctx.scale(s, s);
  ctx.lineWidth = 2;
  if (itemId === 'damp-matches' || itemId === 'dry-matches') {
    ctx.fillStyle = itemId === 'damp-matches' ? '#5a6a7a' : '#a64a3a';
    ctx.fillRect(-14, -8, 28, 16);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-14, -8, 28, 5);
    ctx.strokeStyle = '#d98a2b';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath(); ctx.moveTo(-8 + i * 8, 8); ctx.lineTo(-6 + i * 8, 16); ctx.stroke();
    }
    if (itemId === 'damp-matches') {
      ctx.fillStyle = 'rgba(120, 170, 220, 0.8)';
      ctx.beginPath(); ctx.arc(8, 2, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-4, 5, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#ffcf6e';
      ctx.beginPath(); ctx.arc(10, -12, 3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (itemId === 'brass-button') {
    ctx.fillStyle = '#c9a13a';
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a2a';
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#5a4210';
    for (const [hx, hy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      ctx.beginPath(); ctx.arc(hx, hy, 2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (itemId === 'oil-can') {
    ctx.fillStyle = '#4a5a6a';
    ctx.fillRect(-12, -6, 24, 20);
    ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(22, -14); ctx.lineTo(26, -12); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a7a8a';
    ctx.fillRect(-12, -10, 24, 6);
    ctx.strokeStyle = '#2c3442';
    ctx.beginPath(); ctx.arc(-16, 4, 7, 0, Math.PI * 2); ctx.stroke();
  } else if (itemId === 'crank-handle') {
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(10, 12); ctx.lineTo(10, -12); ctx.stroke();
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(4, -18, 12, 12);
    ctx.fillStyle = '#4a5568';
    ctx.beginPath(); ctx.arc(-14, 12, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// The pulsing star that marks a hotspot as usable.
export function drawGlint(ctx, x, y, t, period) {
  const phase = (t % period) / period;
  const scale = 0.7 + 0.5 * Math.sin(phase * Math.PI * 2);
  const alpha = 0.55 + 0.45 * Math.sin(phase * Math.PI * 2);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.quadraticCurveTo(2, -2, 9, 0);
  ctx.quadraticCurveTo(2, 2, 0, 9);
  ctx.quadraticCurveTo(-2, 2, -9, 0);
  ctx.quadraticCurveTo(-2, -2, 0, -9);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---- The dawn win screen -------------------------------------------------
// Painted once, when the game is won: the beam has found the ship, the sky
// is breaking, and the lighthouse is lit again.
export function paintWin() {
  const c = makeCanvas(CANVAS_W, SCENE_H);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#2a3a5e');
  g.addColorStop(0.45, '#c96a4a');
  g.addColorStop(0.7, '#f2b25c');
  g.addColorStop(1, '#f7dc9a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  ctx.fillStyle = '#fff3c8';
  ctx.beginPath(); ctx.arc(1120, 130, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 200, 0.35)';
  ctx.beginPath(); ctx.arc(1120, 130, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d98a5a';
  ctx.fillRect(0, 380, CANVAS_W, 220);
  ctx.fillStyle = '#b96a4a';
  ctx.fillRect(0, 380, CANVAS_W, 8);
  ctx.fillStyle = '#2c3442';
  ctx.beginPath();
  ctx.moveTo(180, 600); ctx.lineTo(210, 180); ctx.lineTo(270, 180); ctx.lineTo(300, 600);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath(); ctx.arc(240, 160, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c8';
  ctx.beginPath(); ctx.arc(240, 160, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c222c';
  ctx.fillRect(196, 130, 88, 12);
  // The ship, clear of the panel, turning for open water on the right.
  ctx.fillStyle = '#0f2438';
  ctx.beginPath();
  ctx.moveTo(1020, 430); ctx.lineTo(1140, 430); ctx.lineTo(1120, 452); ctx.lineTo(1040, 452);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.moveTo(1050, 430); ctx.lineTo(1090, 398); ctx.lineTo(1096, 430); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.moveTo(1098, 430); ctx.lineTo(1128, 402); ctx.lineTo(1132, 430); ctx.closePath(); ctx.fill();
  grain(ctx, 4242);
  return c;
}
