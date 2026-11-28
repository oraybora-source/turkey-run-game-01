// stages.js — Farmyard to Kitchen: the two zones of the escape.
// One job: decide which zone a distance is in, how hard that zone is, and
// where the Freedom Gate stands. No DOM, no canvas.

export const FREEDOM_DISTANCE = 1000;
export const KITCHEN_START = 500;
export const FARMYARD_END = 500;

/** 'FARMYARD' from 0 to 500 m, 'KITCHEN' from 500 to 1000 m. */
export function zoneAt(distance) {
  return distance >= KITCHEN_START ? 'KITCHEN' : 'FARMYARD';
}

/** Human zone label, shown in the HUD. */
export function zoneLabel(distance) {
  return zoneAt(distance) === 'KITCHEN' ? 'KITCHEN' : 'FARMYARD';
}

/**
 * How closely hazards are packed, in metres between spawns.
 * The kitchen packs hazards tighter than the farmyard: the escalation
 * is visible (more ovens and knives on screen), not just a HUD number.
 */
export function hazardGap(distance) {
  return zoneAt(distance) === 'KITCHEN' ? 55 : 85;
}

/** Farmer speed multiplier for the zone: the kitchen farmer is 15% faster. */
export function farmerZoneMultiplier(distance) {
  return zoneAt(distance) === 'KITCHEN' ? 1.15 : 1.0;
}

/** How long the farmer spends checking one hiding spot, in seconds. */
export function searchCheckSeconds(distance) {
  return zoneAt(distance) === 'KITCHEN' ? 1 : 2;
}

/** True once the turkey has reached the Freedom Gate. */
export function hasEscaped(distance) {
  return distance >= FREEDOM_DISTANCE;
}
