// hiding.js — HIDE & SEEK: the hook of Turkey's Great Escape.
// One job: the hiding spots (Haystack in the farmyard, Pantry Cupboard in
// the kitchen) and the rules of hiding in them. No DOM, no canvas.
// Hide breaks the chase and forces Bram into SEARCH; hiding in one spot for
// more than 8 seconds always gets Tom found — hide is a breather, not a win.

import { nextInt } from './random.js';

export const MAX_HIDE_SECONDS = 8;

export function createHidingSpots(rng) {
  const spots = [];
  const distances = [120, 300, 480, 620, 780, 920];
  for (let i = 0; i < distances.length; i += 1) {
    const inKitchen = distances[i] >= 500;
    spots.push({
      id: i + 1,
      distance: distances[i],
      x: nextInt(rng, 220, 480),
      kind: inKitchen ? 'Pantry Cupboard' : 'Haystack',
    });
  }
  return spots;
}

export function createHiding(rng) {
  return { spots: createHidingSpots(rng), trappedByOven: false };
}

/** Screen x of a spot, from its world distance (same projection as obstacles). */
export function spotScreenX(spot, turkeyX, distance) {
  return spot.x + (spot.distance - distance) * 8;
}

/** The nearest spot Tom could hide in right now, or null if none is close. */
export function nearestHidingSpot(hiding, turkey, distance) {
  let best = null;
  let bestDx = Infinity;
  for (const spot of hiding.spots) {
    const dx = Math.abs(spotScreenX(spot, turkey.x, distance) - turkey.x);
    const ahead = Math.abs(spot.distance - distance);
    if (ahead <= 40 && dx < bestDx) {
      best = spot;
      bestDx = dx;
    }
  }
  return bestDx <= 90 ? best : null;
}

/** Try to hide: only works right next to a spot. Returns the spot or null. */
export function tryHide(hiding, turkey, distance) {
  if (turkey.hidden || turkey.jumping) return null;
  const spot = nearestHidingSpot(hiding, turkey, distance);
  if (!spot) return null;
  turkey.hidden = true;
  turkey.hiddenSpotId = spot.id;
  turkey.hiddenTime = 0;
  return spot;
}

/** Leave the hiding spot (player's choice, or found by Bram). */
export function leaveHiding(turkey) {
  turkey.hidden = false;
  turkey.hiddenSpotId = null;
  turkey.hiddenTime = 0;
}

/** True when Tom has hidden in one spot too long: Bram is guaranteed to find him. */
export function hideExpired(turkey) {
  return turkey.hidden && turkey.hiddenTime >= MAX_HIDE_SECONDS;
}
