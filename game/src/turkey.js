// turkey.js — Tom the Turkey, the player.
// One job: everything the turkey's body does — dodge, jump, slide, hide,
// sprint — plus stamina, lives and getting hit. No DOM, no canvas.
// Input is a plain object { left, right, jump, slide, hide, sprint } so the
// same code serves a human player and the headless autopilot in the tests.

export const TURKEY_MIN_X = 180;
export const TURKEY_MAX_X = 520;
export const TURKEY_START_X = 300;
export const GROUND_Y = 560;
export const BASE_SPEED = 8;
export const SPRINT_SPEED = 12;
export const MAX_LIVES = 3;

export function createTurkey() {
  return {
    x: TURKEY_START_X,
    y: GROUND_Y,
    vy: 0,
    jumping: false,
    sliding: false,
    hidden: false,
    hiddenSpotId: null,
    hiddenTime: 0,
    sprinting: false,
    stamina: 100,
    lives: MAX_LIVES,
    stun: 0,
    invulnerable: 0,
    dust: 0,
    facing: 1,
  };
}

/** How high Tom is off the ground right now, in pixels. */
export function jumpHeight(turkey) {
  return GROUND_Y - turkey.y;
}

/** Tom's running speed in metres per second, before the farmer's view of it. */
export function turkeySpeed(turkey) {
  if (turkey.stun > 0 || turkey.hidden) return 0;
  return turkey.sprinting ? SPRINT_SPEED : BASE_SPEED;
}

export function updateTurkey(turkey, input, dt) {
  if (turkey.stun > 0) turkey.stun -= dt;
  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;

  // Sprint drains stamina; walking refills it in about 3 seconds.
  const wantSprint = input.sprint && turkey.stamina > 1 && !turkey.hidden && turkey.stun <= 0;
  turkey.sprinting = wantSprint;
  if (wantSprint) turkey.stamina = Math.max(0, turkey.stamina - 30 * dt);
  else turkey.stamina = Math.min(100, turkey.stamina + 33 * dt);

  // Dodge: move sideways. Left/Right (or A/D) only — Down never dodges.
  if (turkey.stun <= 0 && !turkey.hidden) {
    const move = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (move !== 0) {
      turkey.x += move * 260 * dt;
      turkey.facing = move;
    }
    turkey.x = Math.max(TURKEY_MIN_X, Math.min(TURKEY_MAX_X, turkey.x));
  }

  // Slide: hold Down/S to duck under hanging racks. Slide is not a dodge.
  turkey.sliding = Boolean(input.slide) && !turkey.jumping && turkey.stun <= 0 && !turkey.hidden;

  // Jump: Up/W/Space, only from the ground.
  if (input.jump && !turkey.jumping && turkey.stun <= 0 && !turkey.hidden) {
    turkey.vy = -640;
    turkey.jumping = true;
  }
  if (turkey.jumping) {
    turkey.vy += 1800 * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.jumping = false;
      turkey.dust = 0.35;
    }
  }
  if (turkey.dust > 0) turkey.dust -= dt;
  if (turkey.hidden) turkey.hiddenTime += dt;
  return turkey;
}

/** A hit: lose one life, get stunned, briefly invulnerable. Returns lives left. */
export function turkeyHit(turkey, stunSeconds) {
  if (turkey.invulnerable > 0) return turkey.lives;
  turkey.lives -= 1;
  turkey.stun = stunSeconds;
  turkey.invulnerable = 1.5;
  turkey.hidden = false;
  turkey.hiddenSpotId = null;
  return turkey.lives;
}
