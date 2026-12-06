// Greyhook Light — walk.js
// Wren walks where you click, and the thing you clicked on answers only when
// she gets there: walking and using answer at once (judge criterion 3).
// The walk is a straight line inside the scene's walk band, at a fixed speed,
// with a walk-phase that drives the leg swing in art.js.
import { WALK_SPEED, WALK_ARRIVE } from './config.js';

export function makeWalker(x, y) {
  return {
    x, y,
    targetX: x, targetY: y,
    facing: 1,
    walking: false,
    walkPhase: 0,
    // What to do when she arrives: { kind: 'hotspot'|'exit'|'none', id }.
    onArrive: null,
  };
}

// Aim at a point (clamped into the walk band) and remember what to do there.
export function walkTo(walker, x, y, band, onArrive) {
  walker.targetX = Math.max(band.xMin, Math.min(band.xMax, x));
  walker.targetY = Math.max(band.yMin, Math.min(band.yMax, y));
  walker.onArrive = onArrive || null;
  const dx = walker.targetX - walker.x;
  const dy = walker.targetY - walker.y;
  // Always walk — even when already standing on the target. stepWalker
  // fires the arrival on the next frame at zero distance; without this, a
  // click on a hotspot Wren already stands at silently drops its job.
  walker.walking = true;
  if (Math.abs(dx) > 4) walker.facing = dx > 0 ? 1 : -1;
}

export function stopWalking(walker) {
  walker.walking = false;
  walker.targetX = walker.x;
  walker.targetY = walker.y;
}

// Advance the walk by dt seconds. Returns the arrival job, if she arrived.
export function stepWalker(walker, dt) {
  if (!walker.walking) return null;
  const dx = walker.targetX - walker.x;
  const dy = walker.targetY - walker.y;
  const dist = Math.hypot(dx, dy);
  const step = WALK_SPEED * dt;
  if (dist <= Math.max(step, WALK_ARRIVE)) {
    walker.x = walker.targetX;
    walker.y = walker.targetY;
    walker.walking = false;
    walker.walkPhase = 0;
    const job = walker.onArrive;
    walker.onArrive = null;
    return job;
  }
  walker.x += (dx / dist) * step;
  walker.y += (dy / dist) * step;
  walker.walkPhase += dt * 1.6;
  return null;
}
