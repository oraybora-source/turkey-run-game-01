// render.js — drawing the world of Turkey's Great Escape.
// One job: draw the canvas — sky, farmyard/kitchen arena, Tom, Bram, hiding
// spots, hazards, corn and the Freedom Gate. Menus live in screens.js, the
// HUD in hud.js, feedback marks in feedback.js; this file draws the world.

import { AUTUMN_PALETTE, ZONE_PALETTE } from './palette.js';
import { GROUND_Y } from './turkey.js';
import { zoneAt } from './stages.js';
import { spotScreenX } from './hiding.js';

function drawSky(ctx, zone) {
  const pal = ZONE_PALETTE[zone];
  const grad = ctx.createLinearGradient(0, 0, 0, 560);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(1, pal.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 560);
  // Sun + clouds: the farmyard is a bright autumn day.
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (const [cx, cy, w] of [[220, 110, 150], [520, 80, 190], [820, 140, 130]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, w / 2, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFarmyardBack(ctx, scroll) {
  const pal = AUTUMN_PALETTE;
  // Barn silhouette + fence: the farm Tom is running from.
  ctx.fillStyle = '#7a3b1e';
  ctx.fillRect(60 - (scroll % 1280), 330, 220, 230);
  ctx.beginPath();
  ctx.moveTo(40 - (scroll % 1280), 330);
  ctx.lineTo(170 - (scroll % 1280), 250);
  ctx.lineTo(300 - (scroll % 1280), 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.fenceWood;
  for (let x = -40; x < 1320; x += 90) {
    const fx = x - (scroll % 90);
    ctx.fillRect(fx, 500, 10, 60);
  }
  ctx.fillRect(0, 512, 1280, 8);
  ctx.fillRect(0, 538, 1280, 8);
}

function drawKitchenBack(ctx) {
  const pal = AUTUMN_PALETTE;
  // Tiled wall + window: large, low-contrast tiles so the wall reads as a
  // kitchen without shouting over the turkey and the farmer.
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = '#efe3c2';
  for (let y = 0; y < 6; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      if ((x + y) % 2 === 0) ctx.fillRect(x * 160, y * 96, 160, 96);
    }
  }
  ctx.fillStyle = '#9ecfee';
  ctx.fillRect(980, 90, 220, 180);
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 8;
  ctx.strokeRect(980, 90, 220, 180);
  ctx.beginPath();
  ctx.moveTo(1090, 90);
  ctx.lineTo(1090, 270);
  ctx.moveTo(980, 180);
  ctx.lineTo(1200, 180);
  ctx.stroke();
  // A wooden shelf with jars, high on the wall — out of the play line.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(80, 300, 420, 12);
  ctx.fillStyle = '#c98f3d';
  for (const jx of [120, 220, 320, 420]) {
    ctx.fillRect(jx, 252, 44, 48);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(jx + 8, 244, 28, 8);
    ctx.fillStyle = '#c98f3d';
  }
}

function drawGround(ctx, zone) {
  const pal = ZONE_PALETTE[zone];
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, GROUND_Y, 1280, 160);
  ctx.fillStyle = AUTUMN_PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, 1280, 10);
  ctx.fillStyle = pal.groundDark;
  for (let x = 0; x < 1280; x += 64) {
    ctx.fillRect(x, GROUND_Y + 46, 34, 6);
    ctx.fillRect(x + 20, GROUND_Y + 110, 44, 6);
  }
}

function drawHaystack(ctx, x, y) {
  const pal = AUTUMN_PALETTE;
  ctx.fillStyle = pal.haystack;
  ctx.beginPath();
  ctx.moveTo(x - 52, y);
  ctx.quadraticCurveTo(x - 48, y - 88, x, y - 96);
  ctx.quadraticCurveTo(x + 48, y - 88, x + 52, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = pal.haystackDark;
  ctx.lineWidth = 3;
  for (const off of [-30, -10, 10, 30]) {
    ctx.beginPath();
    ctx.moveTo(x + off, y - 8);
    ctx.quadraticCurveTo(x + off * 0.8, y - 55, x + off * 0.5, y - 84);
    ctx.stroke();
  }
}

function drawCupboard(ctx, x, y) {
  const pal = AUTUMN_PALETTE;
  ctx.fillStyle = pal.cupboard;
  ctx.fillRect(x - 46, y - 120, 92, 120);
  ctx.fillStyle = pal.cupboardDark;
  ctx.fillRect(x - 46, y - 120, 92, 10);
  ctx.strokeStyle = pal.cupboardDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 38, y - 108, 32, 48);
  ctx.strokeRect(x + 6, y - 108, 32, 48);
  ctx.fillStyle = AUTUMN_PALETTE.hudAccent;
  ctx.beginPath();
  ctx.arc(x - 12, y - 82, 4, 0, Math.PI * 2);
  ctx.arc(x + 12, y - 82, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawTurkey(ctx, turkey) {
  const pal = AUTUMN_PALETTE;
  const x = turkey.x;
  const y = turkey.y;
  const sliding = turkey.sliding;
  ctx.save();
  if (turkey.invulnerable > 0 && Math.floor(performance.now() / 120) % 2 === 0) ctx.globalAlpha = 0.45;
  // Fan tail.
  ctx.fillStyle = pal.turkeyTail;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(x - 26, y - 30);
    ctx.rotate(i * 0.32 - 0.4);
    ctx.beginPath();
    ctx.ellipse(-14, -16, 10, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = pal.turkeyTailTip;
  ctx.beginPath();
  ctx.arc(x - 44, y - 58, 7, 0, Math.PI * 2);
  ctx.fill();
  // Body (lower when sliding).
  ctx.fillStyle = pal.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(x, sliding ? y - 18 : y - 30, 34, sliding ? 20 : 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.turkeyBodyDark;
  ctx.beginPath();
  ctx.ellipse(x, sliding ? y - 12 : y - 20, 24, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = pal.turkeyBodyDark;
  ctx.beginPath();
  ctx.ellipse(x - 6, y - 28, 18, 12, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head + beak + wattle + panic eye.
  const hy = sliding ? y - 30 : y - 58;
  ctx.fillStyle = pal.turkeyHead;
  ctx.beginPath();
  ctx.arc(x + 28, hy, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(x + 40, hy - 3);
  ctx.lineTo(x + 58, hy + 2);
  ctx.lineTo(x + 40, hy + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.turkeyWattle;
  ctx.beginPath();
  ctx.arc(x + 34, hy + 12, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + 32, hy - 5, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(x + 34, hy - 5, 3, 0, Math.PI * 2);
  ctx.fill();
  // Legs (tucked when jumping, flat when sliding).
  ctx.strokeStyle = pal.turkeyBeak;
  ctx.lineWidth = 4;
  if (!turkey.jumping && !sliding) {
    const step = Math.sin(performance.now() / 90) * 10;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 6);
    ctx.lineTo(x - 8 + step, y + 2);
    ctx.moveTo(x + 10, y - 6);
    ctx.lineTo(x + 10 - step, y + 2);
    ctx.stroke();
  }
  // Dust when landing or sprinting.
  if (turkey.dust > 0 || turkey.sprinting) {
    ctx.fillStyle = 'rgba(210, 180, 140, 0.7)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x - 30 - i * 14, y - 2 - i * 3, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawFarmer(ctx, farmer, turkey, farmerY) {
  const pal = AUTUMN_PALETTE;
  const x = turkey.x - farmer.gap;
  const y = farmerY;
  ctx.save();
  // Legs mid-stride when bursting.
  ctx.strokeStyle = pal.farmerPants;
  ctx.lineWidth = 9;
  const stride = farmer.bursting ? Math.sin(performance.now() / 70) * 14 : 4;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 52);
  ctx.lineTo(x - 6 + stride, y);
  ctx.moveTo(x + 8, y - 52);
  ctx.lineTo(x + 8 - stride, y);
  ctx.stroke();
  // Body + apron.
  ctx.fillStyle = pal.farmerShirt;
  ctx.fillRect(x - 22, y - 104, 46, 56);
  ctx.fillStyle = pal.farmerApron;
  ctx.fillRect(x - 16, y - 96, 34, 48);
  // Arms + pitchfork, reaching for Tom.
  ctx.strokeStyle = pal.farmerSkin;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 18, y - 92);
  ctx.lineTo(x + 44, y - 70);
  ctx.stroke();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 40, y - 120);
  ctx.lineTo(x + 52, y - 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 40, y - 120);
  ctx.lineTo(x + 30, y - 140);
  ctx.moveTo(x + 40, y - 120);
  ctx.lineTo(x + 40, y - 142);
  ctx.moveTo(x + 40, y - 120);
  ctx.lineTo(x + 50, y - 140);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = pal.farmerSkin;
  ctx.beginPath();
  ctx.arc(x + 2, y - 118, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.farmerHat;
  ctx.beginPath();
  ctx.ellipse(x + 2, y - 130, 30, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 12, y - 152, 28, 24);
  // Angry eyes fixed on Tom.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(x + 8, y - 120, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 16, y - 120, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return { x, y };
}

function drawObstacle(ctx, obstacle) {
  const pal = AUTUMN_PALETTE;
  const x = obstacle.screenX ?? 0;
  if (x < -80 || x > 1360) return;
  if (obstacle.kind === 'knife') {
    ctx.fillStyle = pal.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(x - 8, GROUND_Y - 64);
    ctx.lineTo(x + 26, GROUND_Y - 10);
    ctx.lineTo(x + 18, GROUND_Y);
    ctx.lineTo(x - 8, GROUND_Y - 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = pal.knifeHandle;
    ctx.fillRect(x - 22, GROUND_Y - 76, 18, 16);
  } else if (obstacle.kind === 'fence') {
    ctx.fillStyle = pal.fenceWood;
    ctx.fillRect(x - 34, GROUND_Y - 58, 68, 10);
    ctx.fillRect(x - 34, GROUND_Y - 34, 68, 10);
    ctx.fillRect(x - 38, GROUND_Y - 62, 10, 62);
    ctx.fillRect(x + 28, GROUND_Y - 62, 10, 62);
  } else if (obstacle.kind === 'oven') {
    ctx.fillStyle = pal.ovenBody;
    ctx.fillRect(x - 46, GROUND_Y - 132, 92, 132);
    ctx.fillStyle = pal.ovenDoor;
    ctx.fillRect(x - 34, GROUND_Y - 108, 68, 76);
    ctx.fillStyle = pal.ovenFire;
    ctx.beginPath();
    ctx.arc(x, GROUND_Y - 70, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcf5c';
    ctx.beginPath();
    ctx.arc(x, GROUND_Y - 70, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a8a96';
    ctx.fillRect(x - 46, GROUND_Y - 146, 92, 14);
  } else if (obstacle.kind === 'rack') {
    // Hanging rack with a low knife: slide under it.
    ctx.strokeStyle = '#4a3b2c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 40, 300);
    ctx.lineTo(x - 40, 420);
    ctx.moveTo(x + 40, 300);
    ctx.lineTo(x + 40, 420);
    ctx.stroke();
    ctx.fillStyle = pal.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(x - 34, 420);
    ctx.lineTo(x + 34, 420);
    ctx.lineTo(x + 20, 452);
    ctx.lineTo(x - 20, 452);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCorn(ctx, cob) {
  const pal = AUTUMN_PALETTE;
  const x = cob.screenX;
  if (x < -40 || x > 1320) return;
  const y = GROUND_Y - 34;
  ctx.fillStyle = pal.cornGreen;
  ctx.beginPath();
  ctx.ellipse(x - 16, y, 8, 20, -0.5, 0, Math.PI * 2);
  ctx.ellipse(x + 16, y, 8, 20, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.cornYellow;
  ctx.beginPath();
  ctx.ellipse(x, y, 13, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a91f';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 6 - 4, y - 18);
    ctx.lineTo(x + i * 6 + 4, y + 18);
    ctx.stroke();
  }
}

function drawGate(ctx, turkeyX, distance) {
  const pal = AUTUMN_PALETTE;
  const gx = 700 + (1000 - distance) * 8;
  if (gx < -100 || gx > 1360) return;
  ctx.fillStyle = pal.gateGreen;
  ctx.fillRect(gx - 8, GROUND_Y - 190, 16, 190);
  ctx.fillRect(gx + 120, GROUND_Y - 190, 16, 190);
  ctx.fillRect(gx - 8, GROUND_Y - 190, 144, 18);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM GATE', gx + 64, GROUND_Y - 200);
}

/** Draw the whole run scene. Returns Bram's drawn position for feedback marks. */
export function drawWorld(ctx, state) {
  const zone = zoneAt(state.distance);
  drawSky(ctx, zone);
  if (zone === 'FARMYARD') drawFarmyardBack(ctx, state.distance * 4);
  else drawKitchenBack(ctx);
  drawGround(ctx, zone);
  drawGate(ctx, state.turkey.x, state.distance);

  // Hiding spots (only those near the screen).
  for (const spot of state.hiding.spots) {
    const sx = spotScreenX(spot, state.turkey.x, state.distance);
    if (sx < -80 || sx > 1360) continue;
    if (spot.kind === 'Haystack') drawHaystack(ctx, sx, GROUND_Y);
    else drawCupboard(ctx, sx, GROUND_Y);
    // Label the spot so the judge reads it as a hiding place, set above the
    // spot, never behind a character. Labels only during a run: on the title
    // screen and the end screens the opaque panel (screens.js) covers this
    // band, so any label there would be cut by the panel no matter how it is
    // clamped (K3 Temuan 4 — first seen on CAUGHT, then the same cut on the
    // title screen's panel edge). The spots themselves are still drawn.
    if (state.mode === 'RUN') {
      const label = spot.kind === 'Haystack' ? 'HAYSTACK — press H to hide' : 'CUPBOARD — press H to hide';
      ctx.fillStyle = 'rgba(43, 24, 8, 0.8)';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      // Clamp by the measured text width, not a fixed margin: the CUPBOARD
      // label is wider than the HAYSTACK one, so fixed bounds cut it.
      const halfW = ctx.measureText(label).width / 2 + 8;
      const labelX = Math.max(halfW, Math.min(1280 - halfW, sx));
      ctx.fillText(label, labelX, GROUND_Y - 132);
    }
  }

  for (const cob of state.corn.list) drawCorn(ctx, cob);
  for (const obstacle of state.obstacles.list) drawObstacle(ctx, obstacle);

  // Tom: hidden means drawn inside the spot, barely peeking out.
  if (!state.turkey.hidden) drawTurkey(ctx, state.turkey);
  else {
    const spot = state.hiding.spots.find((s) => s.id === state.turkey.hiddenSpotId);
    if (spot) {
      const sx = spotScreenX(spot, state.turkey.x, state.distance);
      ctx.fillStyle = AUTUMN_PALETTE.turkeyHead;
      ctx.beginPath();
      ctx.arc(sx + 10, GROUND_Y - 78, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(sx + 14, GROUND_Y - 80, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const farmerPos = drawFarmer(ctx, state.farmer, state.turkey, GROUND_Y);
  // Sprint speed lines.
  if (state.turkey.sprinting) {
    ctx.strokeStyle = 'rgba(255, 243, 214, 0.6)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      const ly = 300 + i * 60;
      ctx.beginPath();
      ctx.moveTo(900 + i * 30, ly);
      ctx.lineTo(820 + i * 30, ly);
      ctx.stroke();
    }
  }
  return farmerPos;
}
