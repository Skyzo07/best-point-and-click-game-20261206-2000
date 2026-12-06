// Greyhook Light — dialogue.js
// The dialogue bar: a queue of lines, typed out letter by letter, with
// click-to-complete and click-to-advance. Choices (the bearing question) are
// buttons drawn in the bar. Nothing here knows about puzzles; it only
// carries words, a speaker, and what happens when a choice is picked.
import { TYPE_SPEED, LINE_MIN_MS, DIALOGUE_Y, DIALOGUE_H, CANVAS_W, PALETTE as P } from './config.js';

export function makeDialogue() {
  return {
    queue: [],
    current: null, // { speaker, text, shown, startedAt, onDone }
    choices: null, // [{ label, onPick }] while a choice is open
    finished: false,
  };
}

// Add a line. `speaker` may be '' for narration. `onDone` runs when the line
// has been fully shown and the player advances past it.
export function say(dialogue, speaker, text, onDone) {
  dialogue.queue.push({ speaker, text, onDone: onDone || null });
  if (!dialogue.current) nextLine(dialogue);
}

export function sayMany(dialogue, lines) {
  for (const [speaker, text] of lines) say(dialogue, speaker, text);
}

function nextLine(dialogue) {
  dialogue.current = dialogue.queue.shift() || null;
  if (dialogue.current) {
    dialogue.current.shown = 0;
    dialogue.current.startedAt = performance.now();
  }
}

// A choice blocks the queue until the player picks one.
export function askChoice(dialogue, speaker, text, options) {
  say(dialogue, speaker, text, () => {
    dialogue.choices = options;
  });
}

export function choiceRects(dialogue) {
  if (!dialogue.choices) return [];
  const rects = [];
  const totalW = dialogue.choices.length * 300 + (dialogue.choices.length - 1) * 16;
  let x = (CANVAS_W - totalW) / 2;
  for (let i = 0; i < dialogue.choices.length; i += 1) {
    rects.push({ x, y: DIALOGUE_Y + 8, w: 300, h: 44, index: i });
    x += 316;
  }
  return rects;
}

// Advance the typewriter. Call once per frame with the frame time.
export function stepDialogue(dialogue, now) {
  const cur = dialogue.current;
  if (!cur) return;
  const target = cur.text.length;
  const elapsed = (now - cur.startedAt) / 1000;
  cur.shown = Math.min(target, Math.floor(elapsed * TYPE_SPEED));
}

// Click on the dialogue bar. Returns true when the click was consumed here.
export function clickDialogue(dialogue, x, y, now) {
  if (dialogue.choices) {
    for (const r of choiceRects(dialogue)) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        const picked = dialogue.choices[r.index];
        dialogue.choices = null;
        dialogue.finished = false;
        if (picked.onPick) picked.onPick();
        return true;
      }
    }
    return true; // clicks on the bar while choosing do nothing else
  }
  const cur = dialogue.current;
  if (!cur) return false;
  if (cur.shown < cur.text.length) {
    cur.shown = cur.text.length; // complete the line at once
    return true;
  }
  if (now - cur.startedAt < LINE_MIN_MS) return true;
  const done = cur.onDone;
  dialogue.current = null;
  if (done) done();
  nextLine(dialogue);
  return true;
}

export function dialogueBusy(dialogue) {
  return dialogue.current !== null || dialogue.choices !== null || dialogue.queue.length > 0;
}

export function drawDialogueBar(ctx, dialogue) {
  ctx.fillStyle = P.dialogueBg;
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_W, DIALOGUE_H);
  ctx.fillStyle = P.dialogueEdge;
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_W, 3);
  const cur = dialogue.current;
  if (dialogue.choices) {
    ctx.fillStyle = P.textDim;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Choose where to turn the beam — the logbook names the bearing.', 24, DIALOGUE_Y + 24);
    for (const r of choiceRects(dialogue)) {
      const opt = dialogue.choices[r.index];
      ctx.fillStyle = '#2a2016';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = P.amber;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = P.text;
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(opt.label, r.x + r.w / 2, r.y + 28);
      ctx.textAlign = 'left';
    }
    return;
  }
  if (!cur) {
    ctx.fillStyle = P.textDim;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Click something to look at it. Right-click to examine. Click an object in your pack, then click the world to use it.', 24, DIALOGUE_Y + 36);
    return;
  }
  if (cur.speaker) {
    ctx.fillStyle = P.amber;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(cur.speaker.toUpperCase(), 24, DIALOGUE_Y + 22);
  }
  ctx.fillStyle = P.text;
  ctx.font = '17px Georgia, serif';
  const text = cur.text.slice(0, cur.shown);
  const startX = cur.speaker ? 170 : 24;
  wrapText(ctx, text, startX, DIALOGUE_Y + 24, CANVAS_W - startX - 24, 21);
  if (cur.shown >= cur.text.length) {
    const blink = Math.floor(performance.now() / 500) % 2 === 0;
    if (blink) {
      ctx.fillStyle = P.amber;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W - 34, DIALOGUE_Y + 34);
      ctx.lineTo(CANVAS_W - 22, DIALOGUE_Y + 34);
      ctx.lineTo(CANVAS_W - 28, DIALOGUE_Y + 42);
      ctx.closePath(); ctx.fill();
    }
  }
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}
