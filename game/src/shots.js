// shots.js — deterministic staging for screenshots (?shot=, kit pattern).
// One job: turn a URL query into the exact game state a screenshot needs.
// Staging sets the state the same way real play would reach it (same score
// formula, same lives, same zone); it never invents a number the formula
// cannot produce. The four shots follow rencana-shot.md:
//   ?shot=title   — title screen, before any run
//   ?shot=run     — mid-run in the kitchen: 640 m, score 790, 2 lives
//   ?shot=escaped — ESCAPED: 1000 m, score 1250, 2 lives
//   ?shot=caught  — CAUGHT: 512 m, score 562, 0 lives
// A ?seed= value overrides the run seed so a shot can be replayed exactly.

import { createRng } from './random.js';
import { computeScore } from './score.js';

export function shotParams() {
  const query = new URLSearchParams(window.location.search);
  return { shot: query.get('shot'), seed: query.get('seed') };
}

/**
 * Build a staged state for the requested shot. Returns null when no ?shot=
 * is present (normal play). `freshState` builds a blank state to fill in.
 */
export function applyShot(freshState, params) {
  if (!params.shot) return null;
  // Default seed 1 when no ?seed= is given, so a staged state always has a
  // defined seed (a function object has no .seed — the old default was undefined).
  const seed = params.seed !== null ? Number(params.seed) >>> 0 : 1;
  const rng = createRng(seed);
  const state = freshState(seed, rng);
  const shot = params.shot;

  if (shot === 'title') {
    state.mode = 'TITLE';
    return state;
  }

  if (shot === 'run') {
    // Kitchen, mid-jump over a carving knife, Bram right behind with "!".
    // Frozen: the staged run does not keep playing, so the screenshot shows
    // exactly the planned numbers (640 m, score 790, 2 lives).
    // POLISH 29 Nov 2026 (Gas Kevin 05:43 WIB): the knife's staged screenX
    // was 378 — 78 px ahead of Tom, so the old cover showed Tom floating
    // BESIDE the knife, not jumping OVER it. screenX now equals Tom's x, so
    // the blade sits directly under Tom's body: the jump-over-knife moment
    // the concept promised. STAGING ONLY — no number, seed or gameplay
    // value changed; the knife's staged distance (646 m) is untouched.
    // ROUND 3: Tom staged further right (turkey.x 300 → 420, inside the
    // real 180–520 range) because the round-2 critic verdict was that the
    // action occupied only ~15% of the frame at the far left. The cluster
    // scale in render.js (1.5x about Tom) does the enlarging; this x moves
    // the cluster centre-left (~24% of the frame). Corn screenX moved with
    // Tom (540 → 520, 700 → 620) so neither cob collides with the oven
    // after scaling; their staged distances (660/690 m) are untouched.
    state.mode = 'RUN';
    state.frozen = true;
    state.distance = 640;
    state.cornCount = 6;
    state.nearMiss = 0;
    state.turkey.lives = 2;
    state.turkey.x = 420;
    state.turkey.y = 560 - 70;
    state.turkey.jumping = true;
    state.turkey.vy = -120;
    state.farmer.gap = 120;
    state.farmer.mode = 'CHASE';
    state.obstacles.list = [
      { distance: 646, x: 330, kind: 'knife', passed: false, minDx: 40, nearMiss: false, screenX: 420 },
      { distance: 700, x: 420, kind: 'oven', passed: false, minDx: 200, nearMiss: false, screenX: 820 },
      { distance: 590, x: 250, kind: 'fence', passed: true, minDx: 120, nearMiss: false, screenX: -150 },
    ];
    state.obstacles.nextDistance = 720;
    state.corn.list = [
      { distance: 660, x: 380, taken: false, screenX: 520 },
      { distance: 690, x: 300, taken: false, screenX: 620 },
    ];
    // One cupboard ahead on the right, clear of Bram: the hook stays visible
    // in the cover shot without the farmer standing inside the cupboard.
    // Kitchen zone (700 m) must hide in a Pantry Cupboard, never a Haystack
    // (hiding.js: kitchen spots are Cupboards; Haystack is farmyard-only).
    state.hiding.spots = [{ id: 1, distance: 700, x: 500, kind: 'Pantry Cupboard' }];
    state.score = computeScore(state.distance, state.cornCount, state.nearMiss);
    return state;
  }

  if (shot === 'escaped') {
    state.mode = 'ESCAPED';
    state.distance = 1000;
    state.cornCount = 6;
    state.nearMiss = 2;
    state.turkey.lives = 2;
    state.turkey.x = 640;
    state.score = computeScore(state.distance, state.cornCount, state.nearMiss);
    state.newBest = true;
    // K4 fix (audit Tahap 10): a real ESCAPED run saves best=1000 via
    // endRun/saveBestEscape, so the HUD must show it — staged state used
    // to leave bestEscape=0 while the panel claimed NEW BEST ESCAPE.
    state.bestEscape = 1000;
    return state;
  }

  if (shot === 'caught') {
    state.mode = 'CAUGHT';
    state.distance = 512;
    state.cornCount = 2;
    state.nearMiss = 0;
    state.turkey.lives = 0;
    state.farmer.gap = 30;
    state.farmer.mode = 'CHASE';
    state.score = computeScore(state.distance, state.cornCount, state.nearMiss);
    // K4 fix (audit Tahap 10): same as escaped — a real CAUGHT run saves
    // best=512, so the HUD must not show 0 m after a 512 m run.
    state.bestEscape = 512;
    return state;
  }

  return null;
}