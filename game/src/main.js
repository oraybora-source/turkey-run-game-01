// main.js — Turkey's Great Escape: game loop + state machine.
// One job: own the loop and the TITLE → RUN → ESCAPED / CAUGHT machine, and
// wire every system together. The rules live in the system files; this file
// only calls them in the right order, in the right state.
// Win (ESCAPED) is checked before loss (CAUGHT) when both land on one frame.

import { createTurkey, updateTurkey, turkeySpeed, turkeyHit, GROUND_Y } from './turkey.js';
import { createFarmer, updateFarmer, farmerCanCatch, farmerAfterCatch } from './farmer.js';
import { createHiding, tryHide, leaveHiding, hideExpired } from './hiding.js';
import { createObstacles, updateObstacles, judgeObstacle, checkNearMiss, worldScreenX } from './obstacles.js';
import { createCorn, updateCorn, checkCornPickup } from './corn.js';
import { zoneAt, hasEscaped } from './stages.js';
import { computeScore, loadBestEscape, saveBestEscape } from './score.js';
import { createRng, freshSeed } from './random.js';
import { createInput, consumePresses } from './input.js';
import { drawWorld } from './render.js';
import { drawHud } from './hud.js';
import { drawTitleScreen, drawEndScreen, START_BUTTON, AGAIN_BUTTON, pointInButton } from './screens.js';
import { createFeedback, updateFeedback, feedbackHit, feedbackBanner, drawFeedback } from './feedback.js';
import { playJump, playCorn, playHit, playCaught, playEscaped, unlockAudio } from './audio.js';
import { shotParams, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280;
canvas.height = 720;

const statusLine = document.getElementById('status');

function buildState(seed, rng) {
  const turkey = createTurkey();
  return {
    seed,
    rng,
    mode: 'TITLE',
    distance: 0,
    score: 0,
    cornCount: 0,
    nearMiss: 0,
    bestEscape: loadBestEscape(),
    newBest: false,
    turkey,
    farmer: createFarmer(),
    hiding: createHiding(rng),
    obstacles: createObstacles(rng),
    corn: createCorn(rng),
    feedback: createFeedback(),
    zone: 'FARMYARD',
    frozen: false,
    time: 0,
  };
}

const seed = freshSeed();
let state = buildState(seed, createRng(seed));

// Deterministic screenshot staging (?shot=): the same state real play
// would reach, set from the query — used by the screenshot run only.
const staged = applyShot(buildState, shotParams());
if (staged) state = staged;

const input = createInput(canvas);
window.__game = { state, input, canvas };

function startRun() {
  const seed = freshSeed();
  state = buildState(seed, createRng(seed));
  state.mode = 'RUN';
  window.__game.state = state;
  unlockAudio();
  announce('Run started. Escape 1000 metres!');
}

function endRun(won) {
  state.mode = won ? 'ESCAPED' : 'CAUGHT';
  const best = saveBestEscape(state.distance);
  state.newBest = won && state.distance >= state.bestEscape && state.distance > 0;
  state.bestEscape = best;
  if (won) {
    playEscaped();
    feedbackBanner(state.feedback, 'ESCAPED!');
    announce(`Escaped! Final score ${state.score}.`);
  } else {
    playCaught();
    feedbackBanner(state.feedback, 'CAUGHT!');
    announce(`Caught! Final score ${state.score}.`);
  }
}

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

function updateRun(dt, pressed) {
  const turkey = state.turkey;

  // Hide: H near a spot hides Tom; H again (or moving) leaves the spot.
  if (pressed.hide) {
    if (turkey.hidden) leaveHiding(turkey);
    else {
      const spot = tryHide(state.hiding, turkey, state.distance);
      if (spot) announce(`Hidden in the ${spot.kind}. Farmer Bram is searching.`);
    }
  }
  // Hide expires: Bram always finds a spot Tom sits in for over 8 seconds.
  if (hideExpired(turkey)) {
    leaveHiding(turkey);
    state.farmer.gap = 120;
    state.farmer.mode = 'CHASE';
    feedbackBanner(state.feedback, 'FOUND!');
    announce('Found! Farmer Bram spotted Tom.');
  }

  updateTurkey(turkey, { ...input, jump: pressed.jump || input.jump }, dt);

  // Bram hunts from Tom's state; finding Tom's spot ends the hide.
  const search = updateFarmer(state.farmer, turkey, state.hiding, state.distance, dt);
  if (search.found) {
    leaveHiding(turkey);
    state.farmer.gap = 120;
    feedbackBanner(state.feedback, 'FOUND!');
    announce('Found! Farmer Bram spotted Tom.');
  }

  // Tom runs forward; the world scrolls past him.
  const speed = turkeySpeed(turkey);
  state.distance += speed * dt;
  state.distance = Math.max(0, state.distance);
  state.zone = zoneAt(state.distance);

  // Trapped by an oven right ahead? That is what triggers Bram's CORNER.
  const ovenAhead = state.obstacles.list.some(
    (o) => o.kind === 'oven' && o.distance > state.distance && o.distance - state.distance < 25,
  );
  state.hiding.trappedByOven = ovenAhead && turkey.x >= 430;

  updateObstacles(state.obstacles, state.distance, turkey.x);
  updateCorn(state.corn, state.distance, turkey.x);

  // Hazards: one life lost per frame at most; the last life ends the run.
  if (turkey.invulnerable <= 0 && turkey.stun <= 0 && !turkey.hidden) {
    for (const obstacle of state.obstacles.list) {
      obstacle.screenX = worldScreenX(obstacle, state.distance);
      if (obstacle.distance < state.distance - 2 || obstacle.distance > state.distance + 30) continue;
      if (judgeObstacle(obstacle, turkey, state.distance) === 'hit') {
        turkeyHit(turkey, 1);
        playHit();
        feedbackHit(state.feedback);
        feedbackBanner(state.feedback, 'HIT!');
        announce('Hit! One life lost.');
        break;
      }
    }
  }
  // Near-misses: hazards that passed close without a hit.
  for (const obstacle of state.obstacles.list) {
    if (checkNearMiss(obstacle, state.distance)) {
      state.nearMiss += 1;
      announce('Near-miss! +50.');
    }
  }
  // Corn pickups.
  for (const cob of state.corn.list) {
    if (checkCornPickup(cob, turkey)) {
      state.cornCount += 1;
      playCorn();
    }
  }

  // Bram catches Tom by touch: one life, thrown back 30 m.
  if (farmerCanCatch(state.farmer, turkey)) {
    turkeyHit(turkey, 1);
    state.distance = Math.max(0, state.distance - 30);
    farmerAfterCatch(state.farmer);
    playHit();
    feedbackHit(state.feedback);
    feedbackBanner(state.feedback, 'CAUGHT BY BRAM!');
    announce('Farmer Bram caught Tom! One life lost.');
  }

  // One score, computed from the one state, for HUD and end screens alike.
  state.score = computeScore(state.distance, state.cornCount, state.nearMiss);

  // End conditions: ESCAPED wins ties (distance is checked first).
  if (hasEscaped(state.distance)) {
    endRun(true);
  } else if (turkey.lives <= 0) {
    endRun(false);
  }
}

function update(dt) {
  const pressed = consumePresses(input);
  updateFeedback(state.feedback, dt);
  state.time += dt;

  if (state.mode === 'TITLE') {
    const start = pressed.click
      ? pointInButton(pressed.click, START_BUTTON)
      : pressed.jump || input.anyKey;
    if (start && (pressed.click || pressed.jump)) {
      startRun();
      return;
    }
    if (pressed.click) return;
    // Any jump key (Space/Up/W) also starts the run from the title.
    return;
  }

  if (state.mode === 'RUN') {
    if (pressed.jump && state.turkey.y === GROUND_Y && !state.turkey.jumping) playJump();
    if (!state.frozen) updateRun(dt, pressed);
    return;
  }

  // ESCAPED / CAUGHT: R or the button runs again.
  if (state.mode === 'ESCAPED' || state.mode === 'CAUGHT') {
    const again = pressed.click ? pointInButton(pressed.click, AGAIN_BUTTON) : false;
    if (again) {
      startRun();
      return;
    }
    if (input.anyKey && (input.jumpPressed === false && pressed.jump)) {
      startRun();
    }
  }
}

// Title keyboard: Enter starts; R restarts from an end screen.
window.addEventListener('keydown', (event) => {
  if (state.mode === 'TITLE' && event.code === 'Enter') startRun();
  if ((state.mode === 'ESCAPED' || state.mode === 'CAUGHT') && event.code === 'KeyR') startRun();
});

function render() {
  ctx.clearRect(0, 0, 1280, 720);
  if (state.mode === 'TITLE') {
    drawWorld(ctx, state);
    drawTitleScreen(ctx, state.bestEscape);
    return;
  }
  const farmerPos = drawWorld(ctx, state);
  drawHud(ctx, state);
  drawFeedback(ctx, state.feedback, state.farmer.mode, farmerPos.x, farmerPos.y);
  if (state.mode === 'ESCAPED') drawEndScreen(ctx, state, true);
  else if (state.mode === 'CAUGHT') drawEndScreen(ctx, state, false);
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
