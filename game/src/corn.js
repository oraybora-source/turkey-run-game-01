// corn.js — Corn Cob pickups.
// One job: scatter corn along the escape route from the seed and judge
// pickups. Corn is the score-vs-risk trade-off: it sits on riskier lines,
// so chasing +25 means running closer to the knives. No DOM, no canvas.

import { worldScreenX } from './obstacles.js';
import { jumpHeight } from './turkey.js';

export function createCorn(rng) {
  return { rng, list: [], nextDistance: 60 };
}

export function updateCorn(corn, distance, turkeyX) {
  while (corn.nextDistance < distance + 320) {
    const d = corn.nextDistance;
    corn.list.push({
      distance: d,
      x: 220 + Math.floor(corn.rng() * 300),
      taken: false,
      screenX: 0,
    });
    corn.nextDistance += 45 + Math.floor(corn.rng() * 70);
  }
  corn.list = corn.list.filter((c) => !c.taken && c.distance > distance - 40);
  for (const c of corn.list) c.screenX = worldScreenX(c, distance);
  return corn;
}

/** True when Tom runs through a cob. Corn sits low: a high jump sails over it. */
export function checkCornPickup(cob, turkey) {
  if (cob.taken) return false;
  const dx = Math.abs(cob.screenX - turkey.x);
  if (dx < 42 && jumpHeight(turkey) < 90) {
    cob.taken = true;
    return true;
  }
  return false;
}
