// Greyhook Light — puzzles.js (part 1)
// The story's state machine: every flag, every item use, every line Maren
// says. Puzzles are solved from the story, not by combining everything with
// everything: each step has a reason in the logbook or in something an NPC
// told you, and Maren remembers what you have and have not done.
import { SHIP_SECONDS, BELL_PAUSE, BEARINGS } from './config.js';
import { say, sayMany, askChoice } from './dialogue.js';
import { addItem, removeItem, hasItem } from './inventory.js';
import { sfx } from './audio.js';

export function makeGame() {
  return {
    scene: 'cottage',
    time: 0,
    ship: 0, // 0 = far out, 1 = on the rocks
    bellUntil: 0, // game time until which the ship holds still
    flags: {
      logbookRead: false,
      oilTaken: false,
      matchesDry: false,
      oilFilled: false,
      crankTaken: false,
      crankInstalled: false,
      lensCranked: false,
      wickLit: false,
      bellRung: false,
      marenMet: false,
      marenToldBearing: false,
      bearingSet: false,
      beamFoundShip: false,
    },
    beamAngle: -1.1, // the dark lens points at the floor until it is cranked
    lensAngle: 0,
    won: false,
    lost: false,
    stats: { clicks: 0, itemsUsed: 0, bells: 0 },
  };
}

export function shipLabel(state) {
  if (state.ship < 0.34) return 'still far out, a smudge of sail on the horizon';
  if (state.ship < 0.67) return 'closer now — you can make out her two masts';
  return 'close, too close — her sails fill the whole window';
}

// ---- Cottage -------------------------------------------------------------
function cottageStove(state, inv, dialogue, audio, item) {
  if (item === 'damp-matches') {
    removeItem(inv, 'damp-matches');
    addItem(inv, 'dry-matches');
    state.flags.matchesDry = true;
    state.stats.itemsUsed += 1;
    sfx.use(audio);
    sayMany(dialogue, [
      ['Wren', 'I hold the matches over the embers until they steam, then stop steaming. Dry. At last.'],
      ['Wren', 'Dry matches. Now the wick, up in the lamp room — if I can get the oil there first.'],
    ]);
    return true;
  }
  if (item === 'dry-matches') {
    say(dialogue, 'Wren', 'The matches are dry already. Save them for the wick.');
    return true;
  }
  if (item) {
    say(dialogue, 'Wren', 'The stove wants nothing to do with that.');
    return true;
  }
  say(dialogue, 'Wren', 'The embers glow faintly. Something damp would dry over them, if I had anything damp.');
  return true;
}

function cottageLogbook(state, inv, dialogue, audio, item) {
  if (item) {
    say(dialogue, 'Wren', 'The logbook is paper. Best not to test it against that.');
    return true;
  }
  if (state.flags.logbookRead) {
    say(dialogue, 'Wren', 'The last page, again: oil for the lamp, a crank for the lens, and the bearing — north-east, two points off the headland.');
    return true;
  }
  state.flags.logbookRead = true;
  sfx.pickup(audio);
  sayMany(dialogue, [
    ['Maren (written)', '"Keeper — if the lamp dies, do not panic. Oil for the lamp. A crank for the lens. A match for the wick."'],
    ['Maren (written)', '"Turn the beam north-east, two points off the headland. That is where the ships come. And ring the fog bell — it buys you time."'],
    ['Wren', 'Maren’s handwriting, and Maren’s ghost waiting out on the cliff. She wrote this the night she died. I’d better do as it says.'],
  ]);
  return true;
}

function cottageOilCan(state, inv, dialogue, audio, item) {
  if (item) {
    say(dialogue, 'Wren', 'The oil can is full enough. It goes to the lamp, not to this shelf.');
    return true;
  }
  if (state.flags.oilTaken) return false;
  state.flags.oilTaken = true;
  addItem(inv, 'oil-can');
  sfx.pickup(audio);
  say(dialogue, 'Wren', 'The oil can, half full. Lamp oil — the lamp room drinks this like water.');
  return true;
}

// ---- Cliff ---------------------------------------------------------------
export function talkToMaren(state, dialogue, audio) {
  const f = state.flags;
  sfx.talk(audio);
  if (!f.marenMet && !f.logbookRead) {
    f.marenMet = true;
    sayMany(dialogue, [
      ['Maren', '“You’re the new keeper, then. Small. Nervous. Good — the nervous ones last.”'],
      ['Maren', '“You haven’t read my logbook. It’s on the cottage table, where it has always been. Read it first. Then we’ll talk.”'],
    ]);
    return;
  }
  if (!f.marenMet) {
    f.marenMet = true;
    f.marenToldBearing = true;
    sayMany(dialogue, [
      ['Maren', '“You read it. Good. Then you know: oil, crank, match — and the beam north-east, two points.”'],
      ['Maren', '“The fog bell buys you time, if the ship comes too fast. Ring it and she holds her course a while.”'],
      ['Maren', '“The crank handle? The gull has it. Gulls love shiny things, and you’re carrying a shiny brass button, aren’t you?”'],
    ]);
    return;
  }
  // She remembers: later talks change with what you have done.
  if (f.wickLit && !f.bearingSet) {
    say(dialogue, 'Maren', '“The lamp burns! Now turn the beam, keeper — north-east, two points. The ship is waiting to see it.”');
  } else if (f.bellRung && !f.crankTaken) {
    say(dialogue, 'Maren', '“The bell — well rung. Now the gull, keeper. It wants something shiny, and you’re standing there shining.”');
  } else if (f.crankTaken && !f.lensCranked) {
    say(dialogue, 'Maren', '“You’ve got the handle. Fit it in the lamp room and crank the lens round. A stiff lens is a dead lens.”');
  } else if (f.marenToldBearing) {
    say(dialogue, 'Maren', '“North-east, two points. I’ve said it twice now — I shan’t say it a third time.”');
  } else {
    say(dialogue, 'Maren', '“Oil, crank, match. The logbook has it all, if your memory hasn’t.”');
  }
}

function cliffNest(state, inv, dialogue, audio, item) {
  const f = state.flags;
  if (item === 'brass-button') {
    removeItem(inv, 'brass-button');
    addItem(inv, 'crank-handle');
    f.crankTaken = true;
    state.stats.itemsUsed += 1;
    sfx.success(audio);
    sayMany(dialogue, [
      ['Wren', 'I hold out the brass button. The gull snatches it, turns it over, and — satisfied — hops off the nest.'],
      ['Wren', 'There it is, under the twigs: the crank handle. Heavy, brass, exactly the size of the socket in the lamp room.'],
    ]);
    return true;
  }
  if (item) {
    say(dialogue, 'Wren', 'The gull eyes it, unimpressed. It only has eyes for shiny things.');
    return true;
  }
  if (f.crankTaken) {
    say(dialogue, 'Wren', 'The nest is empty now — just twigs and one white feather.');
    return true;
  }
  sayMany(dialogue, [
    ['Wren', 'The gull guards something brass in the nest — the crank handle, I’d bet my boots on it.'],
    ['Wren', 'It won’t let me near. Gulls love shiny things. If I had something shiny to trade…'],
  ]);
  return true;
}

function cliffBell(state, dialogue, audio, item) {
  if (item) {
    say(dialogue, 'Wren', 'The bell wants a hand, not that.');
    return true;
  }
  if (state.time < state.bellUntil) {
    say(dialogue, 'Wren', 'The bell still echoes across the water. The ship holds her course — for now.');
    return true;
  }
  state.flags.bellRung = true;
  state.bellUntil = state.time + BELL_PAUSE;
  state.stats.bells += 1;
  sfx.bell(audio);
  sayMany(dialogue, [
    ['Wren', 'I pull the rope. The fog bell tolls — low, long, out over the water.'],
    ['Wren', 'On the horizon, the ship checks her course. She’s holding. That buys me time.'],
  ]);
  return true;
}

// ---- Lamp room -----------------------------------------------------------
function lampRoomLamp(state, inv, dialogue, audio, item) {
  const f = state.flags;
  if (item === 'oil-can') {
    if (f.oilFilled) {
      say(dialogue, 'Wren', 'The lamp is full already. Save the rest of the oil.');
      return true;
    }
    removeItem(inv, 'oil-can');
    f.oilFilled = true;
    state.stats.itemsUsed += 1;
    sfx.use(audio);
    sayMany(dialogue, [
      ['Wren', 'I pour the oil in, slow and steady. The lamp drinks it down to the last drop.'],
      ['Wren', 'Oil in. Now the wick wants a match — a dry one.'],
    ]);
    return true;
  }
  if (item === 'dry-matches') {
    if (!f.oilFilled) {
      say(dialogue, 'Wren', 'The wick is dry as bone — it would catch and die in a breath. It needs oil first.');
      return true;
    }
    if (f.wickLit) {
      say(dialogue, 'Wren', 'The wick is lit. No more matches needed up here.');
      return true;
    }
    f.wickLit = true;
    state.beamAngle = -0.9;
    sfx.success(audio);
    sayMany(dialogue, [
      ['Wren', 'The match flares — and the wick catches. Light blooms in the glass, warm and gold.'],
      ['Wren', 'The lamp burns! But the beam points at the floor like a shy dog. The crank turns the lens — if the lens will turn.'],
    ]);
    return true;
  }
  if (item) {
    say(dialogue, 'Wren', 'That has no business with the lamp.');
    return true;
  }
  if (f.wickLit) {
    say(dialogue, 'Wren', 'The wick burns steady and gold. Beautiful. Now — where does the beam point?');
  } else if (f.oilFilled) {
    say(dialogue, 'Wren', 'The lamp is full of oil, the wick waiting. A dry match would wake it.');
  } else {
    say(dialogue, 'Wren', 'The great lamp, cold and dry. It wants oil, and then a match for the wick.');
  }
  return true;
}

function lampRoomCrank(state, inv, dialogue, audio, item) {
  const f = state.flags;
  if (item === 'crank-handle') {
    if (f.crankInstalled) {
      say(dialogue, 'Wren', 'The handle is fitted already.');
      return true;
    }
    removeItem(inv, 'crank-handle');
    f.crankInstalled = true;
    state.stats.itemsUsed += 1;
    sfx.use(audio);
    say(dialogue, 'Wren', 'The handle slides into the socket with a clunk that feels like coming home. Now — crank it.');
    return true;
  }
  if (item) {
    say(dialogue, 'Wren', 'The crank wants its handle, not that.');
    return true;
  }
  if (!f.crankInstalled) {
    say(dialogue, 'Wren', 'The crank socket gapes empty. The handle is missing — the gull on the cliff has it, if Maren is to be believed.');
    return true;
  }
  if (f.lensCranked) {
    say(dialogue, 'Wren', 'The lens turns freely now, smooth as a mill wheel. One more thing to do: point the beam.');
    return true;
  }
  f.lensCranked = true;
  state.lensAngle = 0.35;
  state.beamAngle = -0.35;
  sfx.crank(audio);
  sayMany(dialogue, [
    ['Wren', 'I crank — once, twice — and the great lens groans, then glides. It turns!'],
    ['Wren', 'The lens turns. Now the beam can be aimed. The logbook says north-east, two points.'],
  ]);
  return true;
}

function lampRoomLens(state, dialogue, audio, item) {
  const f = state.flags;
  if (item) {
    say(dialogue, 'Wren', 'The lens is glass and brass. It wants turning, not that.');
    return true;
  }
  if (!f.wickLit) {
    say(dialogue, 'Wren', 'The great lens, dark as a winter pond. It can throw light twenty miles — once it has light to throw.');
    return true;
  }
  if (!f.lensCranked) {
    say(dialogue, 'Wren', 'The lamp burns, but the lens sits stiff. Crank it round first — the handle fits the socket beside it.');
    return true;
  }
  if (f.bearingSet) {
    say(dialogue, 'Wren', 'The beam holds north-east, two points, steady as a held breath.');
    return true;
  }
  // The bearing question: three choices, one right. Maren and the logbook
  // both name it; a wrong turn costs nothing but a little time.
  askChoice(dialogue, 'Wren', 'The lamp burns and the lens turns. Where do I point the beam?', BEARINGS.map((b) => ({
    label: b.label,
    onPick: () => chooseBearing(state, dialogue, audio, b),
  })));
  return true;
}

function chooseBearing(state, dialogue, audio, bearing) {
  const f = state.flags;
  if (bearing.correct) {
    f.bearingSet = true;
    f.beamFoundShip = true;
    state.beamAngle = -0.42; // up and out to sea, north-east
    sfx.success(audio);
    sayMany(dialogue, [
      ['Wren', 'North-east, two points. I haul the beam round — and there she is. The ship, lit up gold in the dark.'],
      ['Wren', 'Her sails turn. She’s turning away from the rocks — turning for open water. We did it.'],
    ]);
    // The win screen appears once these lines have played out.
    state.won = true;
  } else {
    sfx.fail(audio);
    if (bearing.id === 'e') {
      say(dialogue, 'Wren', 'Due east — nothing but open sea and my own foolishness. The logbook said north-east, two points. Again.');
    } else {
      say(dialogue, 'Wren', 'South-west — the beam sweeps the headland and finds only rock. North-east, two points. The logbook was clear.');
    }
  }
}

// ---- Dispatch: one entry point for every click on a hotspot --------------
// `item` is the selected inventory item id, or null for a plain click.
// Returns true when the click did something (so the caller can play a click
// sound and count the click).
export function interactHotspot(state, inv, dialogue, audio, hotspotId, item) {
  state.stats.clicks += 1;
  switch (hotspotId) {
    case 'stove': return cottageStove(state, inv, dialogue, audio, item);
    case 'logbook': return cottageLogbook(state, inv, dialogue, audio, item);
    case 'oil-can': return cottageOilCan(state, inv, dialogue, audio, item);
    case 'maren': talkToMaren(state, dialogue, audio); return true;
    case 'nest': return cliffNest(state, inv, dialogue, audio, item);
    case 'bell': return cliffBell(state, dialogue, audio, item);
    case 'lamp': return lampRoomLamp(state, inv, dialogue, audio, item);
    case 'crank': return lampRoomCrank(state, inv, dialogue, audio, item);
    case 'lens': return lampRoomLens(state, dialogue, audio, item);
    default: return false;
  }
}

// Right-click: examine. A line of description, no state change — except the
// ship, which always tells you how much time you have left.
export function examineHotspot(state, dialogue, hotspotId) {
  state.stats.clicks += 1;
  const lines = {
    stove: 'Black iron, still warm from Maren’s last night. The embers glow faintly — enough to dry something damp.',
    logbook: 'Maren’s logbook, salt-stained, the last page still open. Her handwriting leans like a ship in wind.',
    'oil-can': 'Lamp oil, half full, on the shelf where Maren always kept it. It smells of the sea.',
    window: `Through the glass: the night sea, and the ship, ${shipLabel(state)}.`,
    chart: 'A chart of Greyhook Headland, inked in Maren’s hand. A small cross marks the rocks. A small ship is drawn just off them.',
    maren: 'Old Maren, keeper before me, pale as sea-mist and twice as stubborn. She died at this post and declined to leave it.',
    nest: 'Twigs, string, one white feather — and something brass, glinting. The gull’s hoard.',
    bell: 'The fog bell, green with salt. Its rope hangs within reach. One good pull and the whole bay hears it.',
    'tower-door': 'The lighthouse door, iron-bound, groaning on hinges older than the village.',
    ship: `The ship, ${shipLabel(state)}. If the lamp stays dark, the rocks will have her.`,
    lens: 'The great lens: rings of glass in a brass frame, big as a cartwheel. Dark now — but it remembers the light.',
    lamp: 'The lamp itself, brass and glass. It wants oil, then a match, in that order.',
    crank: 'The crank that turns the lens. The socket is empty — no handle. Gears like teeth, waiting.',
    'lamp-window': `Through the glass: the sea, the rocks, and the ship, ${shipLabel(state)}.`,
    stairs: 'Stone steps spiralling down into the dark of the tower. The cliff path waits at the bottom.',
  };
  const line = lines[hotspotId];
  if (line) say(dialogue, '', line);
  return !!line;
}

// ---- The ship, the clock, and losing -------------------------------------
// Advance game time by dt seconds. The ship creeps in unless the bell has
// bought a pause, or the game is already won or lost.
export function stepGame(state, dt) {
  if (state.won || state.lost) return;
  state.time += dt;
  if (state.time < state.bellUntil) return;
  state.ship += dt / SHIP_SECONDS;
  if (state.ship >= 1) {
    state.ship = 1;
    state.lost = true;
  }
}

export function resetGame(state) {
  const fresh = makeGame();
  Object.assign(state, fresh);
}
