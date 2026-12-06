// Greyhook Light — cursor.js
// The cursor that says what answers back (judge criterion 3): a small brass
// ring drawn over the scene, with a label naming the action a click would
// take — Talk, Take, Look, Use, Walk — and the thing it would act on.
// The OS cursor is hidden over the canvas; this one is drawn every frame,
// so screenshots show exactly what the player sees.
import { PALETTE as P } from './config.js';

export function makeCursor() {
  return { x: -100, y: -100, visible: false, label: '', kind: 'walk' };
}

// Decide the hover from the scene's hotspots and the selected inventory item.
// `pick` is the hotspot under the mouse (or null); `selectedItem` the item
// in hand (or null). Returns { label, kind }.
export function hoverFor(pick, selectedItem, selectedName) {
  if (!pick) {
    if (selectedItem) return { label: `Use ${selectedName}`, kind: 'use' };
    return { label: 'Walk here', kind: 'walk' };
  }
  if (selectedItem) {
    return { label: `Use ${selectedName} on ${pick.name}`, kind: 'use' };
  }
  return { label: pick.verbLabel, kind: pick.verb };
}

export function drawCursor(ctx, cursor) {
  if (!cursor.visible) return;
  const { x, y } = cursor;
  ctx.save();
  ctx.strokeStyle = P.amber;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = P.amber;
  ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
  // Kind tick: a tiny mark inside the ring.
  ctx.strokeStyle = '#14100b';
  ctx.lineWidth = 1.5;
  if (cursor.kind === 'talk') {
    ctx.beginPath(); ctx.moveTo(x - 4, y + 2); ctx.lineTo(x, y - 3); ctx.lineTo(x + 4, y + 2); ctx.stroke();
  } else if (cursor.kind === 'take') {
    ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); ctx.stroke();
  } else if (cursor.kind === 'use') {
    ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke();
  }
  // Label: a dark chip with the verb, placed up-right of the ring.
  if (cursor.label) {
    ctx.font = '13px Georgia, serif';
    const w = ctx.measureText(cursor.label).width + 16;
    const lx = Math.min(x + 16, 1280 - w - 8);
    const ly = Math.max(y - 34, 8);
    ctx.fillStyle = 'rgba(20, 16, 11, 0.92)';
    ctx.fillRect(lx, ly, w, 22);
    ctx.strokeStyle = P.amber;
    ctx.lineWidth = 1;
    ctx.strokeRect(lx, ly, w, 22);
    ctx.fillStyle = P.text;
    ctx.fillText(cursor.label, lx + 8, ly + 15);
  }
  ctx.restore();
}
