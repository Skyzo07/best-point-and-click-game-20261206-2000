// Greyhook Light — main.js (part 1)
// Boot, the game loop, and the render: scene, chrome, dialogue bar,
// inventory strip, overlays, cursor. Input lives in part 2.
import { CANVAS_W, CANVAS_H, DIALOGUE_Y, INVENTORY_Y, PALETTE as P } from './config.js';
import { makeGame, stepGame, resetGame, interactHotspot, examineHotspot } from './puzzles.js';
import { makeDialogue, say, sayMany, stepDialogue, clickDialogue, dialogueBusy, drawDialogueBar } from './dialogue.js';
import { makeInventory, slotAt, drawInventory } from './inventory.js';
import { makeWalker, walkTo, stepWalker } from './walk.js';
import { makeCursor, hoverFor, drawCursor } from './cursor.js';
import { SCENES, hotspotAt, hotspotWalkTo, drawScene, drawSceneChrome } from './scenes.js';
import { sceneBackgrounds } from './scenes.js';
import { makeAudio, sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = makeGame();
const inv = makeInventory();
const dialogue = makeDialogue();
const walker = makeWalker(640, 530);
const cursor = makeCursor();
const audio = makeAudio();

let shotMode = null; // 'cover' | 'cliff' | 'lamp' | 'win' | null
let frozenT = 0;
let helpOpen = false;
let visited = new Set();
let lastTime = performance.now();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  shotMode = shot;
  const staged = stageShot(shot, game, inv, dialogue, walker);
  frozenT = staged.frozenT;
  visited.add(game.scene);
} else {
  // The opening: two lines that set the stakes, then the player is free.
  sayMany(dialogue, [
    ['Wren', 'Greyhook Lighthouse, midnight. The lamp has gone out — and a ship is steering for the rocks.'],
    ['Wren', 'I’m Wren, the new keeper. Maren’s logbook is on the table. Oil, crank, match — that’s what it says.'],
  ]);
}

function scene() {
  return SCENES[game.scene];
}

function changeScene(to) {
  game.scene = to;
  const s = SCENES[to];
  walker.x = s.spawn.x;
  walker.y = s.spawn.y;
  walker.targetX = s.spawn.x;
  walker.targetY = s.spawn.y;
  walker.walking = false;
  walker.onArrive = null;
  walker.facing = 1;
  if (!visited.has(to)) {
    visited.add(to);
    if (s.firstVisit) say(dialogue, '', s.firstVisit);
  }
}

// The win overlay appears once the winning lines have played out; same for
// the loss overlay once the ship strikes.
function overlayState() {
  if (shotMode === 'win') return 'win'; // the staged win shot is the dawn screen
  if (game.won && !dialogueBusy(dialogue)) return 'win';
  if (game.lost) return 'lose';
  return null;
}

function restart() {
  resetGame(game);
  inv.items = ['damp-matches', 'brass-button'];
  inv.selected = null;
  dialogue.queue = [];
  dialogue.current = null;
  dialogue.choices = null;
  visited = new Set(['cottage']);
  walker.x = 640; walker.y = 530;
  walker.targetX = 640; walker.targetY = 530;
  walker.facing = 1;
  walker.walking = false;
  walker.onArrive = null;
  game.scene = 'cottage';
  say(dialogue, 'Wren', 'Again. The lamp is out, the ship is coming — and this time I know the way.');
}

// A small handle for play-testing (and for the ?shot= staging): the live
// game objects, readable from the console. Harmless in play; invaluable
// when something needs proving.
window.__greyhook = { game, inv, dialogue, walker, audio };

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = shotMode ? frozenT : now;
  if (!shotMode && !overlayState()) stepGame(game, dt);
  const job = stepWalker(walker, dt);
  if (job) runArrival(job);
  stepDialogue(dialogue, now);
  render(t, now);
  requestAnimationFrame(frame);
}

// What happens when Wren reaches the thing she was walking to.
function runArrival(job) {
  if (job.kind === 'exit') {
    sfx.click(audio);
    changeScene(job.to);
    return;
  }
  if (job.kind === 'hotspot') {
    const item = inv.selected;
    interactHotspot(game, inv, dialogue, audio, job.id, item);
    if (item) inv.selected = null;
  }
}

function render(t, now) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  const overlay = overlayState();
  if (overlay === 'win') {
    drawWinScreen(t);
  } else if (overlay === 'lose') {
    drawLoseScreen();
  } else {
    drawScene(ctx, game.scene, { state: game, walker, t });
    drawSceneChrome(ctx, game.scene, game);
  }
  drawDialogueBar(ctx, dialogue);
  drawInventory(ctx, inv, now);
  drawTopButtons(t);
  if (helpOpen) drawHelp();
  drawCursor(ctx, cursor);
}

// ---- Overlays -------------------------------------------------------------
const WIN_BUTTON = { x: 490, y: 478, w: 300, h: 54 };
const LOSE_BUTTON = { x: 490, y: 478, w: 300, h: 54 };
const MUTE_BUTTON = { x: 1190, y: 5, w: 28, h: 24 };
const HELP_BUTTON = { x: 1222, y: 5, w: 28, h: 24 };

function fmtTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function drawWinScreen(t) {
  const bg = sceneBackgrounds();
  ctx.drawImage(bg.win, 0, 0);
  // The beam, sweeping out to the turning ship.
  ctx.save();
  ctx.translate(240, 160);
  ctx.rotate(-0.5 + Math.sin(t / 2400) * 0.08);
  const g = ctx.createLinearGradient(0, 0, 700, 0);
  g.addColorStop(0, 'rgba(255, 207, 110, 0.55)');
  g.addColorStop(1, 'rgba(255, 207, 110, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -8); ctx.lineTo(700, -90); ctx.lineTo(700, 90); ctx.lineTo(0, 8);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  panel(290, 120, 700, 330, 'DAWN OVER GREYHOOK');
  ctx.fillStyle = P.text;
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The beam found the ship. She turned for open water,', 640, 220);
  ctx.fillText('and the sun came up over the rocks like an apology.', 640, 248);
  ctx.fillStyle = P.textDim;
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`The lamp is lit in ${fmtTime(game.time)}  ·  ${game.stats.clicks} interactions  ·  bell rung ${game.stats.bells}×`, 640, 300);
  ctx.fillText('Maren is smiling, somewhere in the mist. The night is yours, keeper.', 640, 330);
  ctx.textAlign = 'left';
  drawButton(WIN_BUTTON, 'PLAY AGAIN');
}

function drawLoseScreen() {
  ctx.fillStyle = 'rgba(5, 8, 16, 0.82)';
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  panel(290, 150, 700, 300, 'THE SHIP STRUCK THE ROCKS');
  ctx.fillStyle = P.text;
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The lamp stayed dark too long. Out on the water,', 640, 250);
  ctx.fillText('a light goes out that no keeper can relight.', 640, 278);
  ctx.fillStyle = P.textDim;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Ring the fog bell next time — it buys you time. And read the logbook first.', 640, 330);
  ctx.textAlign = 'left';
  drawButton(LOSE_BUTTON, 'TRY AGAIN');
}

function panel(x, y, w, h, title) {
  ctx.fillStyle = 'rgba(20, 16, 11, 0.94)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = P.amber;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = P.amber;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 44);
  ctx.textAlign = 'left';
}

function drawButton(r, label) {
  ctx.fillStyle = '#2a2016';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = P.amber;
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = P.text;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, r.x + r.w / 2, r.y + 35);
  ctx.textAlign = 'left';
}

function drawTopButtons(t) {
  // Mute.
  ctx.fillStyle = 'rgba(20, 16, 11, 0.85)';
  ctx.fillRect(MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h);
  ctx.strokeStyle = P.amber;
  ctx.lineWidth = 1;
  ctx.strokeRect(MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h);
  ctx.fillStyle = P.text;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(audio.muted ? '✕' : '♪', MUTE_BUTTON.x + 14, MUTE_BUTTON.y + 17);
  // Help.
  ctx.fillStyle = 'rgba(20, 16, 11, 0.85)';
  ctx.fillRect(HELP_BUTTON.x, HELP_BUTTON.y, HELP_BUTTON.w, HELP_BUTTON.h);
  ctx.strokeStyle = P.amber;
  ctx.strokeRect(HELP_BUTTON.x, HELP_BUTTON.y, HELP_BUTTON.w, HELP_BUTTON.h);
  ctx.fillText('?', HELP_BUTTON.x + 14, HELP_BUTTON.y + 17);
  ctx.textAlign = 'left';
}

function drawHelp() {
  ctx.fillStyle = 'rgba(5, 8, 16, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(290, 90, 700, 470, 'HOW TO PLAY');
  const lines = [
    'Click the world — Wren walks there, then uses what she finds.',
    'Hover anything — the cursor names what a click will do.',
    'Right-click — examine something. No penalty, often a hint.',
    'Click a pack item, then click the world, to use it.',
    '',
    'The ship’s bar (top right) shows how close she has come.',
    'Ring the fog bell to buy time. Read Maren’s logbook first.',
    '',
    'Goal: relight the lamp and turn the beam north-east,',
    'two points off the headland — before the ship reaches the rocks.',
    '',
    'M — mute.  H — this panel.  Esc — put an item away.',
  ];
  ctx.fillStyle = P.text;
  ctx.font = '17px Georgia, serif';
  let y = 170;
  for (const line of lines) {
    if (line) ctx.fillText(line, 330, y);
    y += 30;
  }
  drawButton({ x: 540, y: 490, w: 200, h: 46 }, 'CLOSE');
}

// ---- Input -----------------------------------------------------------------
const ITEM_NAMES = {
  'damp-matches': 'Damp Matches',
  'dry-matches': 'Dry Matches',
  'brass-button': 'Brass Button',
  'oil-can': 'Oil Can',
  'crank-handle': 'Crank Handle',
};

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (CANVAS_W / r.width),
    y: (e.clientY - r.top) * (CANVAS_H / r.height),
  };
}

function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function advanceDialogue(now) {
  clickDialogue(dialogue, 0, DIALOGUE_Y + 10, now);
}

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPos(e);
  cursor.x = p.x;
  cursor.y = p.y;
  cursor.visible = true;
  if (overlayState() || helpOpen) {
    cursor.label = '';
    cursor.kind = 'walk';
    return;
  }
  if (p.y >= INVENTORY_Y) {
    const slot = slotAt(inv, p.x, p.y);
    cursor.label = slot >= 0 ? `${inv.items[slot] === inv.selected ? 'Put away' : 'Take'} ${ITEM_NAMES[inv.items[slot]]}` : 'Pack';
    cursor.kind = 'take';
    return;
  }
  if (p.y >= DIALOGUE_Y) {
    cursor.label = dialogue.choices ? 'Choose' : dialogue.current ? 'Read on' : '';
    cursor.kind = 'talk';
    return;
  }
  const pick = hotspotAt(game.scene, game, p.x, p.y);
  const sel = inv.selected;
  const { label, kind } = hoverFor(pick, sel, sel ? ITEM_NAMES[sel] : '');
  cursor.label = label;
  cursor.kind = kind;
});

canvas.addEventListener('mouseleave', () => {
  cursor.visible = false;
});

canvas.addEventListener('click', (e) => {
  const p = canvasPos(e);
  const now = performance.now();
  if (helpOpen) {
    helpOpen = false;
    return;
  }
  const overlay = overlayState();
  if (overlay === 'win' && inRect(p, WIN_BUTTON)) { restart(); return; }
  if (overlay === 'lose' && inRect(p, LOSE_BUTTON)) { restart(); return; }
  if (overlay) return;
  if (inRect(p, MUTE_BUTTON)) {
    audio.muted = !audio.muted;
    if (!audio.muted) sfx.click(audio);
    return;
  }
  if (inRect(p, HELP_BUTTON)) {
    helpOpen = true;
    return;
  }
  if (dialogue.choices) {
    // Only the choice buttons answer while a choice is open.
    if (p.y >= DIALOGUE_Y) clickDialogue(dialogue, p.x, p.y, now);
    return;
  }
  if (p.y >= INVENTORY_Y) {
    const slot = slotAt(inv, p.x, p.y);
    if (slot >= 0) {
      const id = inv.items[slot];
      inv.selected = inv.selected === id ? null : id;
      sfx.click(audio);
    }
    return;
  }
  if (p.y >= DIALOGUE_Y) {
    advanceDialogue(now);
    return;
  }
  // In the scene: while a line is showing, a click reads on instead of walking.
  if (dialogueBusy(dialogue)) {
    advanceDialogue(now);
    return;
  }
  const pick = hotspotAt(game.scene, game, p.x, p.y);
  if (pick) {
    const walkToPoint = hotspotWalkTo(pick);
    if (pick.exit) {
      if (walkToPoint) walkTo(walker, walkToPoint.x, walkToPoint.y, scene().band, { kind: 'exit', to: pick.exit });
      else changeScene(pick.exit);
      return;
    }
    if (walkToPoint) {
      walkTo(walker, walkToPoint.x, walkToPoint.y, scene().band, { kind: 'hotspot', id: pick.id });
    } else {
      const item = inv.selected;
      interactHotspot(game, inv, dialogue, audio, pick.id, item);
      if (item) inv.selected = null;
    }
    return;
  }
  // Empty ground: just walk.
  walkTo(walker, p.x, p.y, scene().band, null);
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const p = canvasPos(e);
  if (overlayState() || helpOpen) return;
  if (inv.selected) {
    inv.selected = null;
    return;
  }
  if (p.y < DIALOGUE_Y) {
    const pick = hotspotAt(game.scene, game, p.x, p.y);
    if (pick) examineHotspot(game, dialogue, pick.id);
  } else {
    advanceDialogue(performance.now());
  }
});

window.addEventListener('keydown', (e) => {
  const now = performance.now();
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (!overlayState() && !helpOpen) advanceDialogue(now);
  } else if (e.key === 'm' || e.key === 'M') {
    audio.muted = !audio.muted;
  } else if (e.key === 'h' || e.key === 'H' || e.key === '?') {
    helpOpen = !helpOpen;
  } else if (e.key === 'Escape') {
    if (helpOpen) helpOpen = false;
    else inv.selected = null;
  }
});

// Warm the painted backgrounds, then run.
sceneBackgrounds();
requestAnimationFrame(frame);
