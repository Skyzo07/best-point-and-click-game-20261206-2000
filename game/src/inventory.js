// Greyhook Light — inventory.js
// The pack: what Wren carries, the strip at the bottom of the screen, and
// the select-then-use interaction. An item is selected by clicking it;
// clicking the world while one is selected tries to use it there.
import { ITEMS, INVENTORY_Y, INVENTORY_H, CANVAS_W, PALETTE as P } from './config.js';
import { drawItemIcon } from './art.js';

export const SLOT_SIZE = 48;
export const SLOT_GAP = 10;
export const MAX_SLOTS = 5;

export function makeInventory() {
  return {
    items: ['damp-matches', 'brass-button'],
    selected: null, // item id, or null
  };
}

export function hasItem(inv, id) {
  return inv.items.includes(id);
}

export function addItem(inv, id) {
  if (!inv.items.includes(id)) inv.items.push(id);
  return true;
}

export function removeItem(inv, id) {
  const i = inv.items.indexOf(id);
  if (i >= 0) inv.items.splice(i, 1);
  if (inv.selected === id) inv.selected = null;
}

export function slotRect(index) {
  return {
    x: 24 + index * (SLOT_SIZE + SLOT_GAP),
    y: INVENTORY_Y + 6,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  };
}

export function slotAt(inv, x, y) {
  for (let i = 0; i < inv.items.length; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function drawInventory(ctx, inv, now) {
  ctx.fillStyle = P.inventoryBg;
  ctx.fillRect(0, INVENTORY_Y, CANVAS_W, INVENTORY_H);
  ctx.fillStyle = P.inventoryEdge;
  ctx.fillRect(0, INVENTORY_Y, CANVAS_W, 2);
  ctx.fillStyle = P.textDim;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('PACK', CANVAS_W - 24, INVENTORY_Y + 36);
  ctx.textAlign = 'left';
  for (let i = 0; i < MAX_SLOTS; i += 1) {
    const r = slotRect(i);
    const id = inv.items[i];
    ctx.fillStyle = '#241a10';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = id === inv.selected ? P.amber : '#4a3520';
    ctx.lineWidth = id === inv.selected ? 2.5 : 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    if (id) {
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2, 40);
      if (id === inv.selected) {
        const pulse = 0.5 + 0.3 * Math.sin(now / 300);
        ctx.fillStyle = `rgba(242, 178, 92, ${pulse})`;
        ctx.fillRect(r.x, r.y + r.h - 4, r.w, 4);
      }
    }
  }
  // The selected item's name and hint, or a quiet prompt.
  ctx.font = '15px Georgia, serif';
  if (inv.selected) {
    const item = ITEMS[inv.selected];
    ctx.fillStyle = P.amber;
    ctx.fillText(item.name, 330, INVENTORY_Y + 26);
    ctx.fillStyle = P.textDim;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(`${item.hint}  —  click the world to use it, right-click to put it away.`, 330, INVENTORY_Y + 46);
  } else {
    ctx.fillStyle = P.textDim;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Click an object to pick it up. Click a pack item, then the world, to use it.', 330, INVENTORY_Y + 36);
  }
}
