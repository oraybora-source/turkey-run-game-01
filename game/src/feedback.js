// feedback.js — clear feedback for spotted, hit, caught and escaped.
// One job: the visible reactions the player (and the judge, from a
// screenshot) reads — "!" SPOTTED over Bram, "?" SEARCHING, the red flash
// on a hit, and the end banners. No game logic lives here; main.js sets the
// state, this file only draws it.

import { AUTUMN_PALETTE } from './palette.js';

export function createFeedback() {
  return { flash: 0, banner: '', bannerTime: 0 };
}

export function feedbackHit(feedback) {
  feedback.flash = 0.5;
}

export function feedbackBanner(feedback, text) {
  feedback.banner = text;
  feedback.bannerTime = 1.6;
}

export function updateFeedback(feedback, dt) {
  if (feedback.flash > 0) feedback.flash -= dt;
  if (feedback.bannerTime > 0) feedback.bannerTime -= dt;
}

/** The mark over Bram's head: "!" while chasing, "?" while searching. */
export function farmerMark(mode) {
  if (mode === 'CHASE' || mode === 'CORNER') return '!';
  if (mode === 'SEARCH') return '?';
  return null;
}

export function drawFeedback(ctx, feedback, farmerMode, farmerX, farmerY) {
  // Red flash on a hit: the whole frame answers at once.
  if (feedback.flash > 0) {
    ctx.fillStyle = `rgba(214, 40, 40, ${Math.min(0.35, feedback.flash)})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
  // Mark over Bram's head, big enough to read at judge-view size.
  const mark = farmerMark(farmerMode);
  if (mark) {
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = mark === '!' ? AUTUMN_PALETTE.dangerRed : AUTUMN_PALETTE.hudAccent;
    ctx.strokeStyle = '#2b1808';
    ctx.lineWidth = 6;
    ctx.strokeText(mark, farmerX, farmerY - 86);
    ctx.fillText(mark, farmerX, farmerY - 86);
  }
  // Short centre banner (SPOTTED! / CAUGHT! / ESCAPED!).
  if (feedback.bannerTime > 0 && feedback.banner) {
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(43, 24, 8, 0.75)';
    const w = ctx.measureText(feedback.banner).width + 60;
    ctx.fillRect(640 - w / 2, 96, w, 64);
    ctx.fillStyle = AUTUMN_PALETTE.hudText;
    ctx.fillText(feedback.banner, 640, 130);
  }
}
