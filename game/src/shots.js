// Greyhook Light — shots.js
// Staged screenshots: the four frames the entry hands in, each one a real
// play state reached through the game's own state machine — flags set the way
// the puzzles set them, inventory filled the way play fills it, dialogue a
// line the game really says. Animation time is frozen per shot, so the same
// shot always renders the same frame.
import { say } from './dialogue.js';

function setLine(dialogue, speaker, text) {
  dialogue.queue = [];
  dialogue.current = null;
  dialogue.choices = null;
  say(dialogue, speaker, text);
  if (dialogue.current) {
    // Show the whole line at once: a staged shot must not catch the
    // typewriter mid-sentence. startedAt far in the past makes stepDialogue
    // compute it full on the very first frame, whatever the page's clock.
    dialogue.current.shown = dialogue.current.text.length;
    dialogue.current.startedAt = -100000;
  }
}

export function stageShot(name, game, inv, dialogue, walker) {
  // The shots never advance the ship's clock: time stands still for the camera.
  game.time = 0;
  game.bellUntil = 0;
  game.won = false;
  game.lost = false;
  inv.selected = null;
  if (name === 'cliff') {
    game.scene = 'cliff';
    game.ship = 0.4;
    game.flags.logbookRead = true;
    game.flags.oilTaken = true;
    game.flags.matchesDry = true;
    inv.items = ['oil-can', 'dry-matches'];
    walker.x = 440; walker.y = 520; walker.facing = -1;
    walker.targetX = 440; walker.targetY = 520;
    setLine(dialogue, 'Maren', '“You read it. Good. Then you know: oil, crank, match — and the beam north-east, two points.”');
    // frozenT 3150: glint phase 0.25, the hotspot stars at full brightness.
    return { frozenT: 3150 };
  }
  if (name === 'lamp') {
    game.scene = 'lamp-room';
    game.ship = 0.55;
    game.flags.logbookRead = true;
    game.flags.oilTaken = true;
    game.flags.matchesDry = true;
    game.flags.oilFilled = true;
    game.flags.wickLit = true;
    game.flags.crankTaken = true;
    game.beamAngle = -0.9;
    inv.items = ['crank-handle', 'dry-matches'];
    walker.x = 890; walker.y = 520; walker.facing = -1;
    walker.targetX = 890; walker.targetY = 520;
    setLine(dialogue, 'Wren', 'The lamp burns! But the beam points at the floor like a shy dog. The crank turns the lens — if the lens will turn.');
    return { frozenT: 1750 };
  }
  if (name === 'win') {
    game.scene = 'lamp-room';
    game.ship = 0.9;
    game.flags.logbookRead = true;
    game.flags.oilTaken = true;
    game.flags.matchesDry = true;
    game.flags.oilFilled = true;
    game.flags.crankTaken = true;
    game.flags.crankInstalled = true;
    game.flags.lensCranked = true;
    game.flags.wickLit = true;
    game.flags.bellRung = true;
    game.flags.marenMet = true;
    game.flags.marenToldBearing = true;
    game.flags.bearingSet = true;
    game.flags.beamFoundShip = true;
    game.beamAngle = -0.42;
    game.lensAngle = 0.35;
    game.time = 262;
    game.stats.clicks = 41;
    game.stats.itemsUsed = 4;
    game.stats.bells = 1;
    game.won = true;
    inv.items = ['dry-matches'];
    walker.x = 640; walker.y = 520; walker.facing = 1;
    walker.targetX = 640; walker.targetY = 520;
    setLine(dialogue, 'Wren', 'Her sails turn. She’s turning away from the rocks — turning for open water. We did it.');
    return { frozenT: 1750 };
  }
  // Default: the cover — the cottage, the logbook open, two things in the pack.
  game.scene = 'cottage';
  game.ship = 0.08;
  inv.items = ['damp-matches', 'brass-button'];
  walker.x = 430; walker.y = 520; walker.facing = 1;
  walker.targetX = 430; walker.targetY = 520;
  setLine(dialogue, 'Wren', 'Maren’s logbook, open on the table: “Oil for the lamp. A crank for the lens. A match for the wick.”');
  // frozenT 1750: glint phase 0.25, the hotspot stars at full brightness.
  return { frozenT: 1750 };
}
