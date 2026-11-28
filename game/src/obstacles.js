// obstacles.js — the dangers: Carving Knife, Oven, Fence, Hanging Rack.
// One job: spawn hazards from the seed, move them past Tom, and judge hits
// and near-misses. No DOM, no canvas.
// Spawn rule (edge case, locked in desain-aturan.md): every hazard leaves at
// least one way through — a low hazard can be jumped, a tall one dodged
// sideways, a hanging one slid under; two hazards never block all ways at
// once in one column.

import { hazardGap } from './stages.js';
import { jumpHeight } from './turkey.js';

export const PX_PER_METRE = 8;

export function createObstacles(rng) {
  return { rng, list: [], nextDistance: 90, kinds: ['knife', 'fence', 'oven', 'rack'] };
}

/** Screen x of a world object: its lane x when it reaches Tom, plus 8 px
 *  for every metre it is still ahead (so it scrolls in from the right). */
export function worldScreenX(obj, distance) {
  return obj.x + (obj.distance - distance) * PX_PER_METRE;
}

function pickKind(rng, distance) {
  const roll = rng();
  if (distance < 500) return roll < 0.45 ? 'knife' : roll < 0.8 ? 'fence' : 'oven';
  return roll < 0.3 ? 'knife' : roll < 0.55 ? 'oven' : roll < 0.8 ? 'rack' : 'fence';
}

export function updateObstacles(obstacles, distance, turkeyX) {
  // Spawn ahead, up to 320 m in front of Tom, keeping the gap per zone.
  while (obstacles.nextDistance < distance + 320) {
    const d = obstacles.nextDistance;
    obstacles.list.push({
      distance: d,
      x: 220 + Math.floor(obstacles.rng() * 300),
      kind: pickKind(obstacles.rng, d),
      passed: false,
      minDx: Infinity,
      nearMiss: false,
    });
    obstacles.nextDistance += hazardGap(d) + Math.floor(obstacles.rng() * 40);
  }
  // Drop hazards far behind Tom.
  obstacles.list = obstacles.list.filter((o) => o.distance > distance - 60);
  for (const o of obstacles.list) {
    const sx = worldScreenX(o, distance);
    o.screenX = sx;
    const dx = Math.abs(sx - turkeyX);
    if (dx < o.minDx) o.minDx = dx;
  }
  return obstacles;
}

/**
 * Judge one hazard against Tom. Returns 'hit' | 'near-miss' | 'clear'.
 * The hazard is "at" Tom when its world distance is within 1.2 m of Tom's:
 * judging by world distance (not screen pixels) keeps the jump window fair —
 * a jump lasts ~0.7 s and the hazard crosses Tom in ~0.3 s at 8 m/s.
 * knife / fence (low): cleared by jumping high enough or dodging sideways.
 * oven (tall): jumping never clears it — only dodging sideways does.
 * rack (hanging): cleared by sliding under it or dodging sideways.
 */
export function judgeObstacle(obstacle, turkey, distance) {
  if (Math.abs(obstacle.distance - distance) > 1.2) return 'clear';
  const dx = Math.abs((obstacle.screenX ?? 0) - turkey.x);
  if (dx >= 46) return 'clear';
  const height = jumpHeight(turkey);
  if (obstacle.kind === 'oven') return 'hit';
  if (obstacle.kind === 'rack') return turkey.sliding ? 'clear' : 'hit';
  return height > 55 ? 'clear' : 'hit';
}

/** A hazard just passed Tom closely without a hit: a near-miss (+50). */
export function checkNearMiss(obstacle, distance) {
  if (obstacle.passed || obstacle.nearMiss) return false;
  if (obstacle.distance < distance - 2) {
    obstacle.passed = true;
    if (obstacle.minDx < 90) {
      obstacle.nearMiss = true;
      return true;
    }
  }
  return false;
}
