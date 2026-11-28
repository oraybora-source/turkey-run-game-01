// score.js — the Escape Score of Turkey's Great Escape.
// One job: the one scoring formula, used by the HUD and by both end screens,
// so the score on the run can never disagree with the score on the end screen.
// Formula (locked in desain-aturan.md): score = distance + 25 x corn + 50 x near-miss.

export const CORN_POINTS = 25;
export const NEAR_MISS_POINTS = 50;

/** The locked formula. All inputs are counts/distances, never negatives. */
export function computeScore(distance, corn, nearMiss) {
  return Math.floor(distance) + CORN_POINTS * corn + NEAR_MISS_POINTS * nearMiss;
}

/** Split a score back into its parts, for the end screens. */
export function scoreParts(distance, corn, nearMiss) {
  return {
    distance: Math.floor(distance),
    cornBonus: CORN_POINTS * corn,
    nearMissBonus: NEAR_MISS_POINTS * nearMiss,
    total: computeScore(distance, corn, nearMiss),
  };
}

const BEST_KEY = 'turkeyGreatEscapeBest';

/** Best Escape (furthest distance) remembered between runs on this browser. */
export function loadBestEscape() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    const value = raw === null ? 0 : Number(raw);
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

/** Save a new Best Escape; returns the best after the save. */
export function saveBestEscape(distance) {
  const best = Math.max(loadBestEscape(), Math.floor(distance));
  try {
    window.localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // Storage unavailable (private mode, hosting sandbox): the run still counts.
  }
  return best;
}
