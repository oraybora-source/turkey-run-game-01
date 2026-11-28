// farmer.js — Farmer Bram, the opponent who hunts.
// One job: decide what Bram does from the turkey's state right now — CHASE
// when Tom is seen, SEARCH when Tom is lost, CORNER when Tom is trapped —
// plus his stamina rhythm (4 s burst, 2 s rest). No DOM, no canvas.
// This is what makes Bram an opponent who decides, not a patrolling hazard:
// every mode switch reads the player's position, visibility and escape route.

import { farmerZoneMultiplier, searchCheckSeconds } from './stages.js';

export const FARMER_START_GAP = 260;
export const FARMER_CATCH_GAP = 34;

export function createFarmer() {
  return {
    gap: FARMER_START_GAP,
    mode: 'CHASE',
    staminaClock: 0,
    bursting: true,
    lastSeenX: 300,
    lastSeenDistance: 0,
    searchSpotIndex: 0,
    searchTimer: 0,
    searchOrder: [],
    foundSpotId: null,
  };
}

/** Is Bram in a sprint burst right now (first 4 s of each 6 s cycle)? */
export function farmerBursting(farmer) {
  return farmer.bursting;
}

/** Bram's closing speed in pixels per second, for the current mode + zone. */
export function farmerCloseRate(farmer, distance) {
  const base = farmer.bursting ? 50 : 22;
  let rate = base * farmerZoneMultiplier(distance);
  if (farmer.mode === 'CORNER') rate *= 1.4;
  if (farmer.mode === 'SEARCH') rate = 30 * farmerZoneMultiplier(distance);
  return rate;
}

export function updateFarmer(farmer, turkey, hiding, distance, dt) {
  farmer.staminaClock += dt;
  const cycle = farmer.staminaClock % 6;
  farmer.bursting = cycle < 4;

  const visible = !turkey.hidden;
  if (visible) {
    farmer.lastSeenX = turkey.x;
    farmer.lastSeenDistance = distance;
    farmer.searchSpotIndex = 0;
    farmer.searchTimer = 0;
    farmer.searchOrder = [];
  }

  // CORNER: Tom is pinned against the right edge or against an oven wall,
  // so Bram stops chasing straight and cuts the escape route instead.
  // The edge only counts when Tom is genuinely pinned (x >= 500 of 520 max);
  // merely running right of centre is not being cornered.
  const cornered = visible && (turkey.x >= 500 || hiding.trappedByOven === true);
  farmer.mode = !visible ? 'SEARCH' : cornered ? 'CORNER' : 'CHASE';

  if (farmer.mode === 'CHASE' || farmer.mode === 'CORNER') {
    // CHASE cuts to where Tom will land, not where he jumped from: when Tom
    // is mid-jump Bram aims ahead, so a jump alone never shakes him off.
    // The gap closes by Bram's closing rate minus Tom's forward motion.
    const turkeyPxSpeed = (turkey.sprinting ? 12 : 8) * 4;
    farmer.gap -= (farmerCloseRate(farmer, distance) - turkeyPxSpeed) * dt;
    if (farmer.gap < 0) farmer.gap = 0;
  } else {
    // SEARCH: walk to the last place Tom was seen, then check hiding spots
    // one by one, nearest first, with a "?" over Bram's head.
    if (farmer.searchOrder.length === 0) {
      farmer.searchOrder = hiding.spots
        .slice()
        .sort((a, b) => Math.abs(a.distance - farmer.lastSeenDistance) - Math.abs(b.distance - farmer.lastSeenDistance))
        .map((s) => s.id);
    }
    farmer.searchTimer += dt;
    const checkSeconds = searchCheckSeconds(distance);
    if (farmer.searchTimer >= checkSeconds && farmer.searchSpotIndex < farmer.searchOrder.length) {
      const spotId = farmer.searchOrder[farmer.searchSpotIndex];
      farmer.searchSpotIndex += 1;
      farmer.searchTimer = 0;
      if (spotId === turkey.hiddenSpotId) {
        farmer.foundSpotId = spotId;
        return { found: true, spotId };
      }
    }
    // While searching Bram drifts toward Tom's last seen position.
    const drift = 26 * dt;
    farmer.gap = Math.max(120, farmer.gap - drift);
  }
  return { found: false, spotId: null };
}

/** True when Bram is close enough to grab Tom. */
export function farmerCanCatch(farmer, turkey) {
  return !turkey.hidden && turkey.invulnerable <= 0 && farmer.gap <= FARMER_CATCH_GAP;
}

/** After a catch: Tom is thrown back and Bram is pushed away to restart the chase. */
export function farmerAfterCatch(farmer) {
  farmer.gap = 280;
  farmer.mode = 'CHASE';
  farmer.staminaClock = 0;
  farmer.bursting = true;
}
