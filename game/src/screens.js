// screens.js — title, ESCAPED and CAUGHT screens.
// One job: the menus. Each screen has one task: title names the game and
// teaches how to play; the end screens show the final score, the condition
// reached, and a restart button. All strings are English (D10).

import { AUTUMN_PALETTE } from './palette.js';
import { scoreParts } from './score.js';
import { drawHeart } from './hud.js';

export const START_BUTTON = { x: 490, y: 470, w: 300, h: 64 };
export const AGAIN_BUTTON = { x: 490, y: 520, w: 300, h: 64 };

export function pointInButton(point, button) {
  return (
    point &&
    point.x >= button.x &&
    point.x <= button.x + button.w &&
    point.y >= button.y &&
    point.y <= button.y + button.h
  );
}

function drawButton(ctx, button, label) {
  ctx.fillStyle = AUTUMN_PALETTE.buttonGreen;
  ctx.fillRect(button.x, button.y, button.w, button.h);
  ctx.strokeStyle = AUTUMN_PALETTE.panelCream;
  ctx.lineWidth = 3;
  ctx.strokeRect(button.x, button.y, button.w, button.h);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, button.x + button.w / 2, button.y + button.h / 2 + 1);
}

function drawPanel(ctx, x, y, w, h) {
  // Opaque: a translucent panel let clouds, the barn roof (title) and the
  // FREEDOM GATE text (escaped) show through as ghosts (K3 Temuan 5).
  ctx.fillStyle = '#2b1808';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = AUTUMN_PALETTE.hudAccent;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

export function drawTitleScreen(ctx, bestEscape) {
  drawPanel(ctx, 190, 90, 900, 360);
  ctx.textAlign = 'center';
  ctx.fillStyle = AUTUMN_PALETTE.hudAccent;
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText("TURKEY'S GREAT ESCAPE", 640, 170);
  ctx.fillStyle = AUTUMN_PALETTE.hudText;
  ctx.font = '22px sans-serif';
  ctx.fillText('One turkey. One farmer. One thousand metres to freedom.', 640, 214);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = AUTUMN_PALETTE.hudText;
  ctx.fillText('HOW TO PLAY', 640, 262);
  ctx.font = '19px sans-serif';
  ctx.fillText('Run 1000 m from the farmyard to the kitchen before Farmer Bram catches you.', 640, 294);
  ctx.fillText('Jump, slide and hide from knives, ovens and the farmer — grab corn for score.', 640, 322);
  ctx.fillText('Three lives. No lives left means caught; reach the gate and you escape.', 640, 350);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = AUTUMN_PALETTE.hudAccent;
  ctx.fillText('Move: Left / Right or A / D   •   Jump: Up / W / Space   •   Slide: Down / S (hold)', 640, 392);
  ctx.fillText('Hide: H (near a haystack or cupboard)   •   Sprint: Shift', 640, 418);
  drawButton(ctx, START_BUTTON, 'START RUN');
  ctx.fillStyle = AUTUMN_PALETTE.hudText;
  ctx.font = '18px sans-serif';
  ctx.fillText(`Best Escape: ${bestEscape} m`, 640, 570);
  ctx.font = '16px sans-serif';
  ctx.fillText('Press Enter or click START RUN to begin.', 640, 600);
}

export function drawEndScreen(ctx, state, won) {
  const parts = scoreParts(state.distance, state.cornCount, state.nearMiss);
  drawPanel(ctx, 240, 110, 800, 380);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? AUTUMN_PALETTE.hudAccent : AUTUMN_PALETTE.dangerRed;
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', 640, 190);
  ctx.fillStyle = AUTUMN_PALETTE.hudText;
  ctx.font = '22px sans-serif';
  ctx.fillText(
    won
      ? 'Tom slipped through the Freedom Gate — Thanksgiving is cancelled!'
      : 'Farmer Bram caught Tom — dinner is served.',
    640,
    236,
  );
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = AUTUMN_PALETTE.hudAccent;
  ctx.fillText('FINAL SCORE', 640, 286);
  ctx.fillStyle = AUTUMN_PALETTE.hudText;
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(String(parts.total), 640, 336);
  ctx.font = '19px sans-serif';
  ctx.fillText(
    `Distance ${parts.distance} m  •  Corn +${parts.cornBonus}  •  Near-miss +${parts.nearMissBonus}`,
    640,
    372,
  );
  // Lives left, as heart icons — the same icons as the HUD.
  for (let i = 0; i < 3; i += 1) {
    drawHeart(ctx, 604 + i * 36, 420, i < state.turkey.lives);
  }
  if (won && state.newBest) {
    ctx.fillStyle = AUTUMN_PALETTE.hudAccent;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('NEW BEST ESCAPE!', 640, 458);
  }
  drawButton(ctx, AGAIN_BUTTON, won ? 'RUN AGAIN' : 'TRY AGAIN');
  ctx.fillStyle = AUTUMN_PALETTE.hudText;
  ctx.font = '16px sans-serif';
  ctx.fillText('Press R or click the button to run again.', 640, 610);
}
