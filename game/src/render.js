// Gobble Dash: the Great Turkey Escape.
// render.js: every pixel of the game is drawn here on one canvas, no image files.

import { GROUND_Y, STAGES, TURKEY, VIEW, FARMER, GOAL_DISTANCE } from './config.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHeart(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size, y + size * 0.2, x - size * 0.5, y - size * 0.7, x, y - size * 0.1);
  ctx.bezierCurveTo(x + size * 0.5, y - size * 0.7, x + size, y + size * 0.2, x, y + size * 0.9);
  ctx.fill();
}

function drawTurkey(ctx, x, topY, height, time, ducking, running) {
  const legSwing = running ? Math.sin(time * 14) * 10 : 0;
  const bodyY = topY + height * 0.62;
  const bodyRx = ducking ? 34 : 30;
  const bodyRy = ducking ? 20 : 26;
  ctx.save();
  ctx.translate(x + TURKEY.width / 2, 0);
  // Tail feathers, fanned behind.
  ctx.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-26, bodyY - 8);
    ctx.rotate(i * 0.42 - 0.15);
    ctx.beginPath();
    ctx.ellipse(-14, 0, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#a86a2e';
  for (let i = -1; i <= 1; i += 1) {
    ctx.save();
    ctx.translate(-24, bodyY - 12);
    ctx.rotate(i * 0.35);
    ctx.beginPath();
    ctx.ellipse(-12, 0, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const groundLine = GROUND_Y;
  ctx.beginPath();
  ctx.moveTo(-6, bodyY + bodyRy - 4);
  ctx.lineTo(-6 + legSwing, groundLine);
  ctx.moveTo(8, bodyY + bodyRy - 4);
  ctx.lineTo(8 - legSwing, groundLine);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, 0, bodyY, bodyRx, bodyRy);
  ctx.fillStyle = '#a86a2e';
  ellipse(ctx, 2, bodyY + 4, bodyRx - 8, bodyRy - 8);
  // Wing.
  ctx.fillStyle = '#6e4520';
  ctx.save();
  ctx.translate(2, bodyY - 2);
  ctx.rotate(ducking ? 0.5 : -0.25 + Math.sin(time * 14) * 0.08);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Neck and head.
  const headX = 24;
  const headY = ducking ? bodyY - 14 : topY + 12;
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(14, bodyY - 10);
  ctx.lineTo(headX - 2, headY + 8);
  ctx.stroke();
  ctx.fillStyle = '#c98a4b';
  ellipse(ctx, headX, headY, 13, 12);
  // Beak, wattle, eye.
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 26, headY + 3);
  ctx.lineTo(headX + 10, headY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ellipse(ctx, headX + 8, headY + 12, 4, 7);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, headX + 5, headY - 3, 2.5, 2.5);
  ctx.restore();
}

function drawFarmer(ctx, x, time, angry) {
  const legSwing = Math.sin(time * 16) * 12;
  const y = GROUND_Y;
  ctx.save();
  ctx.translate(x + 36, 0);
  // Legs, blue overalls.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, y - 52);
  ctx.lineTo(-8 + legSwing, y);
  ctx.moveTo(8, y - 52);
  ctx.lineTo(8 - legSwing, y);
  ctx.stroke();
  // Body, red shirt and overalls.
  ctx.fillStyle = '#b03a2e';
  roundRect(ctx, -22, y - 108, 44, 58, 10);
  ctx.fill();
  ctx.fillStyle = '#2e4a7a';
  roundRect(ctx, -18, y - 78, 36, 30, 6);
  ctx.fill();
  // Arms pumping.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-20, y - 96);
  ctx.lineTo(-34, y - 70 + legSwing * 0.5);
  ctx.moveTo(20, y - 96);
  ctx.lineTo(34, y - 70 - legSwing * 0.5);
  ctx.stroke();
  // Head, beard, straw hat.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 0, y - 122, 15, 15);
  ctx.fillStyle = '#f0f0f0';
  ellipse(ctx, 0, y - 110, 12, 8);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, -5, y - 126, 2, 2);
  ellipse(ctx, 6, y - 126, 2, 2);
  if (angry) {
    ctx.strokeStyle = '#1d1d1d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, y - 132);
    ctx.lineTo(-2, y - 129);
    ctx.moveTo(9, y - 132);
    ctx.lineTo(3, y - 129);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 0, y - 136, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#c98f2e';
  roundRect(ctx, -11, y - 152, 22, 16, 6);
  ctx.fill();
  ctx.restore();
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(o.x, o.y + 8, o.w, 10);
  ctx.fillRect(o.x, o.y + 34, o.w, 10);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(o.x + 4, o.y, 8, o.h);
  ctx.fillRect(o.x + o.w - 12, o.y, 8, o.h);
  ctx.fillStyle = '#a86a2e';
  ctx.fillRect(o.x + 4, o.y - 4, 8, 8);
  ctx.fillRect(o.x + o.w - 12, o.y - 4, 8, 8);
}

function drawHay(ctx, o) {
  ctx.fillStyle = '#d9a441';
  roundRect(ctx, o.x, o.y, o.w, o.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b9832f';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(o.x + 8, o.y + i * 13);
    ctx.lineTo(o.x + o.w - 8, o.y + i * 13);
    ctx.stroke();
  }
}

function drawKnife(ctx, o, time) {
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
  ctx.rotate(Math.sin(time * 6 + o.x * 0.01) * 0.35);
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(-32, -6);
  ctx.lineTo(14, -9);
  ctx.lineTo(32, 0);
  ctx.lineTo(14, 9);
  ctx.lineTo(-32, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a1e';
  roundRect(ctx, -32, -7, 16, 14, 4);
  ctx.fill();
  ctx.restore();
}

function drawOven(ctx, o, time) {
  ctx.fillStyle = '#3d3d3d';
  roundRect(ctx, o.x - 6, o.y - 8, o.w + 12, o.h + 8, 8);
  ctx.fill();
  ctx.fillStyle = '#5a5a5a';
  roundRect(ctx, o.x, o.y, o.w, o.h, 6);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  roundRect(ctx, o.x + 14, o.y + 22, o.w - 28, 62, 6);
  ctx.fill();
  ctx.fillStyle = o.flameOn ? '#ff9e2e' : '#3a3a3a';
  roundRect(ctx, o.x + 20, o.y + 28, o.w - 40, 50, 4);
  ctx.fill();
  if (o.flameOn) {
    const flick = Math.sin(time * 18) * 6;
    ctx.fillStyle = '#ff5a1e';
    ctx.beginPath();
    ctx.moveTo(o.x + 22, o.y + 24);
    ctx.quadraticCurveTo(o.x + o.w / 2 + flick, o.y - 58, o.x + o.w - 22, o.y + 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.moveTo(o.x + 34, o.y + 24);
    ctx.quadraticCurveTo(o.x + o.w / 2 - flick, o.y - 30, o.x + o.w - 34, o.y + 24);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#dfe6ea';
  ctx.fillRect(o.x + o.w / 2 - 4, o.y + 92, 8, 20);
  ctx.fillStyle = '#ffd23e';
  for (let i = 0; i < 3; i += 1) {
    ellipse(ctx, o.x + 26 + i * 32, o.y + 112, 6, 6);
  }
}

function drawCorn(ctx, p, time) {
  const bob = Math.sin(time * 4 + p.x * 0.02) * 4;
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  ctx.fillStyle = p.kind === 'golden' ? '#ffbf00' : '#ffd23e';
  ellipse(ctx, 0, 0, 12, 18);
  ctx.fillStyle = p.kind === 'golden' ? '#e8a100' : '#e8a13a';
  for (let i = -1; i <= 1; i += 1) {
    ctx.fillRect(i * 7 - 1, -14, 2, 28);
  }
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath();
  ctx.moveTo(-10, 12);
  ctx.lineTo(0, 24);
  ctx.lineTo(10, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFeatherPickup(ctx, p, time) {
  const bob = Math.sin(time * 4 + p.x * 0.02) * 4;
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  ctx.rotate(0.4);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98a4b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 18);
  ctx.stroke();
  ctx.restore();
}

function drawBackground(ctx, world) {
  const stage = STAGES[world.stage];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 1080, 110, 52, 52);
  ctx.fillStyle = '#ffe27a';
  ellipse(ctx, 1080, 110, 40, 40);
  // Clouds, drifting with distance.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const cloudBase = world.distancePx * 0.08;
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 - cloudBase) % 1400 + 1400) % 1400 - 60;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 52, 18);
    ellipse(ctx, cx + 34, cy + 6, 38, 14);
  }
  // Rolling hills.
  ctx.fillStyle = world.stage === 2 ? '#5a2e1e' : '#7a9a4d';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 60);
  for (let x = 0; x <= VIEW.width; x += 80) {
    ctx.lineTo(x, GROUND_Y - 90 - Math.sin((x + world.distancePx * 0.3) * 0.006) * 26);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Stage scenery.
  if (world.stage === 0) {
    ctx.fillStyle = '#a85a2e';
    ctx.fillRect(880, GROUND_Y - 190, 220, 190);
    ctx.fillStyle = '#7a3a1a';
    ctx.beginPath();
    ctx.moveTo(860, GROUND_Y - 190);
    ctx.lineTo(990, GROUND_Y - 260);
    ctx.lineTo(1120, GROUND_Y - 190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe27a';
    ctx.fillRect(920, GROUND_Y - 150, 34, 34);
    ctx.fillRect(1030, GROUND_Y - 150, 34, 34);
  } else if (world.stage === 1) {
    ctx.fillStyle = '#8a2f22';
    ctx.fillRect(860, GROUND_Y - 210, 260, 210);
    ctx.fillStyle = '#5e1f16';
    ctx.beginPath();
    ctx.moveTo(840, GROUND_Y - 210);
    ctx.lineTo(990, GROUND_Y - 290);
    ctx.lineTo(1140, GROUND_Y - 210);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3d1a10';
    roundRect(ctx, 950, GROUND_Y - 130, 80, 130, 8);
    ctx.fill();
  } else {
    ctx.fillStyle = '#c9b8a3';
    ctx.fillRect(0, GROUND_Y - 260, VIEW.width, 260);
    ctx.fillStyle = '#a89880';
    for (let x = 0; x < VIEW.width; x += 90) ctx.fillRect(x, GROUND_Y - 260, 3, 260);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(60, GROUND_Y - 200, 300, 14);
    ctx.fillStyle = '#b03a2e';
    ellipse(ctx, 140, GROUND_Y - 220, 26, 20);
    ellipse(ctx, 230, GROUND_Y - 220, 26, 20);
    ellipse(ctx, 320, GROUND_Y - 220, 26, 20);
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
  // Ground texture ticks scrolling with the world.
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  const tickBase = world.distancePx % 70;
  for (let x = -tickBase; x < VIEW.width; x += 70) {
    ctx.fillRect(x, GROUND_Y + 34, 26, 5);
  }
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(30,16,8,0.72)';
  roundRect(ctx, 16, 12, 1248, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SCORE ' + Math.floor(world.score), 36, 44);
  ctx.fillText(Math.floor(world.distance) + 'm / ' + GOAL_DISTANCE + 'm', 300, 44);
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(STAGES[world.stage].name, 560, 44);
  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    drawHeart(ctx, 830 + i * 36, 44, 13, i < world.lives ? '#e84a3a' : 'rgba(255,255,255,0.25)');
  }
  // Farmer gap meter.
  const meterX = 960;
  const meterW = 220;
  const ratio = Math.max(0, Math.min(1, world.farmerGap / FARMER.maxGap));
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, meterX, 30, meterW, 16, 8);
  ctx.fill();
  ctx.fillStyle = world.farmerGap < FARMER.dangerGap ? '#e84a3a' : '#7ac74f';
  roundRect(ctx, meterX, 30, meterW * ratio, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('FARMER', meterX, 62);
  if (world.farmerGap < FARMER.dangerGap) {
    ctx.fillStyle = Math.floor(world.time * 6) % 2 === 0 ? '#ff5a3a' : '#ffffff';
    ctx.font = 'bold 20px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HE IS RIGHT BEHIND YOU', VIEW.width / 2, 108);
    ctx.textAlign = 'left';
  }
  if (world.messageTime > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, VIEW.width / 2, 150);
    ctx.textAlign = 'left';
  }
  if (world.stageBanner > 0) {
    ctx.fillStyle = 'rgba(30,16,8,0.6)';
    roundRect(ctx, VIEW.width / 2 - 260, 210, 520, 70, 14);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 34px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.stageBannerText, VIEW.width / 2, 246);
    ctx.textAlign = 'left';
  }
}

function drawPanel(ctx, title, titleColor, lines, prompt) {
  ctx.fillStyle = 'rgba(20,10,5,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff6e6';
  roundRect(ctx, 290, 130, 700, 480, 20);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = titleColor;
  ctx.font = 'bold 64px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, 210);
  ctx.fillStyle = '#3a2410';
  ctx.font = '22px Verdana, sans-serif';
  let y = 280;
  for (const line of lines) {
    ctx.fillText(line, VIEW.width / 2, y);
    y += 38;
  }
  ctx.fillStyle = '#b03a2e';
  ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillText(prompt, VIEW.width / 2, 560);
  ctx.textAlign = 'left';
}

export function renderTitle(ctx, world) {
  drawBackground(ctx, world);
  drawTurkey(ctx, 560, GROUND_Y - TURKEY.height, TURKEY.height, world.time, false, false);
  drawFarmer(ctx, 120, world.time, true);
  ctx.fillStyle = 'rgba(30,16,8,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 92px Verdana, sans-serif';
  ctx.fillText('GOBBLE DASH', VIEW.width / 2, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.fillText('The Great Turkey Escape', VIEW.width / 2, 205);
  ctx.font = '22px Verdana, sans-serif';
  ctx.fillText('Thanksgiving is tomorrow. Farmer Bram has the oven hot', VIEW.width / 2, 300);
  ctx.fillText('and the carving knife sharp. Run, Pip. Run for the woods.', VIEW.width / 2, 332);
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.fillStyle = '#ffe27a';
  ctx.fillText('SPACE or CLICK to jump  -  DOWN to duck  -  RIGHT to sprint  -  LEFT to slow down', VIEW.width / 2, 420);
  ctx.fillText('Grab corn for points. Dodge fences, knives and the oven.', VIEW.width / 2, 452);
  ctx.fillText('Do not let Farmer Bram catch you. Reach 1400m to escape.', VIEW.width / 2, 484);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px Verdana, sans-serif';
    ctx.fillText('Press ENTER or click to start', VIEW.width / 2, 560);
  }
  if (world.best > 0) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 22px Verdana, sans-serif';
    ctx.fillText('Best score: ' + Math.floor(world.best), VIEW.width / 2, 620);
  }
  ctx.textAlign = 'left';
}

export function renderWorld(ctx, world) {
  drawBackground(ctx, world);
  for (const p of world.pickups) {
    if (p.kind === 'feather') drawFeatherPickup(ctx, p, world.time);
    else drawCorn(ctx, p, world.time);
  }
  for (const o of world.obstacles) {
    if (o.kind === 'fence') drawFence(ctx, o);
    else if (o.kind === 'hay') drawHay(ctx, o);
    else if (o.kind === 'knife') drawKnife(ctx, o, world.time);
    else if (o.kind === 'oven') drawOven(ctx, o, world.time);
    else if (o.kind === 'puddle') {
      ctx.fillStyle = '#4a7a9a';
      ellipse(ctx, o.x + o.w / 2, o.y + 7, o.w / 2, 9);
    }
  }
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ellipse(ctx, pt.x, pt.y, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
  const blink = world.invincible > 0 && Math.floor(world.time * 12) % 2 === 0;
  if (!blink) {
    const t = world.turkey;
    drawTurkey(ctx, t.x, t.y, TURKEY.height, world.time, t.ducking, true);
  }
  drawFarmer(ctx, world.farmerX(), world.time, world.farmerGap < FARMER.dangerGap);
  drawHud(ctx, world);
}

export function renderEnd(ctx, world) {
  renderWorld(ctx, world);
  if (world.screen === SCREEN_ESCAPED) {
    drawPanel(ctx, 'ESCAPED!', '#3f7a2e', [
      world.overReason,
      '',
      'Score: ' + Math.floor(world.score) + '   Distance: ' + Math.floor(world.distance) + 'm',
      'Best score: ' + Math.floor(world.best),
      'Pip the turkey lives to gobble another day.',
    ], 'Press R or ENTER to run again');
  } else {
    drawPanel(ctx, 'CAUGHT!', '#b03a2e', [
      world.overReason,
      '',
      'Score: ' + Math.floor(world.score) + '   Distance: ' + Math.floor(world.distance) + 'm',
      'Best score: ' + Math.floor(world.best),
      'The oven stays hot. Try a sneakier escape.',
    ], 'Press R or ENTER to run again');
  }
}

export function renderPaused(ctx, world) {
  renderWorld(ctx, world);
  ctx.fillStyle = 'rgba(20,10,5,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW.width / 2, 360);
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText('Press P to keep running', VIEW.width / 2, 420);
  ctx.textAlign = 'left';
}

export function render(ctx, world) {
  if (world.screen === SCREEN_TITLE) renderTitle(ctx, world);
  else if (world.screen === SCREEN_PLAY || world.screen === SCREEN_PAUSED) {
    if (world.screen === SCREEN_PAUSED) renderPaused(ctx, world);
    else renderWorld(ctx, world);
  } else if (world.screen === SCREEN_CAUGHT || world.screen === SCREEN_ESCAPED) renderEnd(ctx, world);
  else renderWorld(ctx, world);
}
