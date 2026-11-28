// hud.js — the HUD: SCORE / DISTANCE / LIVES.
// One job: draw the live numbers, big first, in fixed positions, from the
// one game state — the same state the end screens read, so the numbers can
// never disagree between the run and the end screen.

import { AUTUMN_PALETTE } from './palette.js';
import { zoneLabel } from './stages.js';

export function drawHud(ctx, state) {
  ctx.textBaseline = 'alphabetic';
  // Top bar: one breathing panel, never covering Tom (Tom runs at y ~560).
  ctx.fillStyle = AUTUMN_PALETTE.hudPanel;
  ctx.fillRect(0, 0, 1280, 76);

  ctx.textAlign = 'left';
  ctx.fillStyle = AUTUMN_PALETTE.hudAccent;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('SCORE', 24, 26);
  ctx.fillStyle = AUTUMN_PALETTE.hudText;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(String(state.score), 24, 62);

  ctx.textAlign = 'center';
  ctx.fillStyle = AUTUMN_PALETTE.hudAccent;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('DISTANCE', 640, 26);
  ctx.fillStyle = AUTUMN_PALETTE.hudText;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`${Math.floor(state.distance)} m`, 640, 62);

  // Zone label under the distance: the escalation reads from the HUD too.
  ctx.fillStyle = AUTUMN_PALETTE.hudAccent;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(zoneLabel(state.distance), 800, 62);

  // Lives: heart icons on the right, plus a small Best Escape line.
  ctx.textAlign = 'right';
  ctx.fillStyle = AUTUMN_PALETTE.hudAccent;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('LIVES', 1256, 26);
  for (let i = 0; i < 3; i += 1) {
    drawHeart(ctx, 1180 + i * 34, 48, i < state.turkey.lives);
  }
  ctx.fillStyle = AUTUMN_PALETTE.hudText;
  ctx.font = '15px sans-serif';
  ctx.fillText(`Best Escape: ${state.bestEscape} m`, 1256, 70);

  // Sprint stamina bar, bottom left: the outrunning resource, always visible.
  ctx.fillStyle = 'rgba(43, 24, 8, 0.55)';
  ctx.fillRect(24, 688, 180, 12);
  ctx.fillStyle = state.turkey.stamina > 25 ? AUTUMN_PALETTE.hudAccent : AUTUMN_PALETTE.dangerRed;
  ctx.fillRect(24, 688, 180 * (state.turkey.stamina / 100), 12);
  ctx.fillStyle = AUTUMN_PALETTE.hudText;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SPRINT', 210, 699);
}

/** A heart icon: filled red while the life is held, grey outline once lost. */
export function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -4, -6, -14, 0, -6);
  ctx.bezierCurveTo(6, -14, 12, -4, 0, 8);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = AUTUMN_PALETTE.dangerRed;
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255, 243, 214, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}
