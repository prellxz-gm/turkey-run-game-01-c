// All canvas drawing for The Great Gobble Escape — original hand-drawn art:
// a big fanned-tail turkey, a straw-hat farmer with a visible vision cone,
// barn and haystacks, a tiled kitchen with a glowing oven and a glinting
// knife, and the side-view chase sprint. Few words on screen: colour and
// icons carry the meaning (red cone = danger, green = safe/hide, gold = goal).

import { FARMER, FIELD, KITCHEN, PALETTE, SPRINT, TURKEY } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
  }
  resize();
  window.addEventListener('resize', resize);

  function fit() {
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
  }

  function drawTurkey(x, y, angle, scale, hidden, blink) {
    ctx.save();
    ctx.translate(x, y);
    if (blink) ctx.globalAlpha = 0.45;
    ctx.rotate(angle + Math.PI / 2);
    ctx.scale(scale, scale);
    if (hidden) ctx.globalAlpha = 0.55;
    // Fanned tail.
    for (let i = -3; i <= 3; i += 1) {
      const a = (i * Math.PI) / 9;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = PALETTE.turkeyTail[(i + 3) % PALETTE.turkeyTail.length];
      ctx.beginPath();
      ctx.ellipse(0, -34, 11, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fdf3d8';
      ctx.beginPath();
      ctx.ellipse(0, -52, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a06a3f';
    ctx.beginPath();
    ctx.ellipse(0, 6, 22, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#6b3f1d';
    ctx.beginPath();
    ctx.ellipse(-14, 2, 10, 18, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Head + beak + wattle.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(0, -38, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(12, -34);
    ctx.lineTo(0, -30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath();
    ctx.ellipse(2, -26, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(-5, -42, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -42, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(x, y, angle, state) {
    ctx.save();
    ctx.translate(x, y);
    // Vision cone — the danger signal.
    ctx.save();
    ctx.rotate(angle);
    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, FARMER.viewRange);
    grad.addColorStop(0, state === 'chase' ? 'rgba(229,83,75,0.42)' : PALETTE.cone);
    grad.addColorStop(1, 'rgba(229,83,75,0.02)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, FARMER.viewRange, -FARMER.viewHalfAngle, FARMER.viewHalfAngle);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.coneEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(-FARMER.viewHalfAngle) * FARMER.viewRange, Math.sin(-FARMER.viewHalfAngle) * FARMER.viewRange);
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(FARMER.viewHalfAngle) * FARMER.viewRange, Math.sin(FARMER.viewHalfAngle) * FARMER.viewRange);
    ctx.stroke();
    ctx.restore();
    // Body, overalls, head, straw hat.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a5a8a';
    ctx.fillRect(-18, -6, 36, 26);
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -30, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, -40, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -46, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -40, 30, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Alert mark.
    if (state === 'chase') {
      ctx.fillStyle = '#e5534b';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, -72);
    } else if (state === 'search') {
      ctx.fillStyle = '#f2c94c';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', 0, -72);
    }
    ctx.restore();
  }

  function drawHaystack(x, y, r) {
    ctx.fillStyle = PALETTE.hayDark;
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.55, r, r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.moveTo(x - r, y + r * 0.4);
    ctx.quadraticCurveTo(x, y - r * 1.3, x + r, y + r * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * r * 0.32, y - r * 0.9);
      ctx.lineTo(x + i * r * 0.36, y + r * 0.3);
      ctx.stroke();
    }
  }

  function drawBush(x, y, r) {
    ctx.fillStyle = PALETTE.bush;
    ctx.beginPath();
    ctx.arc(x - r * 0.4, y, r * 0.6, 0, Math.PI * 2);
    ctx.arc(x + r * 0.4, y, r * 0.6, 0, Math.PI * 2);
    ctx.arc(x, y - r * 0.4, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d9440';
    ctx.beginPath();
    ctx.arc(x - r * 0.2, y - r * 0.2, r * 0.3, 0, Math.PI * 2);
    ctx.arc(x + r * 0.3, y, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCorn(x, y, big) {
    const s = big ? 1.4 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = PALETTE.cornGold;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 20, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a83a';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-8 + i * 8, -14);
      ctx.lineTo(-8 + i * 8, 14);
      ctx.stroke();
    }
    ctx.fillStyle = '#4e7d32';
    ctx.beginPath();
    ctx.ellipse(6, -20, 10, 5, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarm(world) {
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.grassDark;
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 173) % FIELD.width;
      const y = (i * 97) % FIELD.height;
      ctx.beginPath();
      ctx.ellipse(x, y, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dirt path to the gate.
    ctx.fillStyle = PALETTE.dirt;
    ctx.beginPath();
    ctx.moveTo(150, 650);
    ctx.quadraticCurveTo(700, 560, 1190, 130);
    ctx.lineTo(1220, 160);
    ctx.quadraticCurveTo(720, 600, 170, 680);
    ctx.closePath();
    ctx.fill();
    // Barn.
    const b = world.barn;
    ctx.fillStyle = PALETTE.barnRed;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = PALETTE.barnDark;
    ctx.beginPath();
    ctx.moveTo(b.x - 8, b.y);
    ctx.lineTo(b.x + b.w / 2, b.y - 46);
    ctx.lineTo(b.x + b.w + 8, b.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fdf3d8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(b.x + b.w / 2 - 26, b.y + b.h);
    ctx.lineTo(b.x + b.w / 2 - 26, b.y + b.h - 52);
    ctx.lineTo(b.x + b.w / 2 + 26, b.y + b.h - 52);
    ctx.lineTo(b.x + b.w / 2 + 26, b.y + b.h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(b.x + b.w / 2 - 26, b.y + b.h - 52);
    ctx.lineTo(b.x + b.w / 2 + 26, b.y + b.h);
    ctx.moveTo(b.x + b.w / 2 + 26, b.y + b.h - 52);
    ctx.lineTo(b.x + b.w / 2 - 26, b.y + b.h);
    ctx.stroke();
    for (const h of world.haystacks) drawHaystack(h.x, h.y, h.r);
    for (const bush of world.bushes) drawBush(bush.x, bush.y, bush.r);
    // Gate (kitchen door).
    const g = world.gate;
    ctx.fillStyle = world.gateOpen ? PALETTE.gateGreen : '#8a5a2b';
    roundRect(ctx, g.x, g.y, g.w, g.h, 8);
    ctx.fill();
    ctx.fillStyle = '#5d3a17';
    ctx.fillRect(g.x + 8, g.y + 8, g.w - 16, g.h - 16);
    if (world.gateOpen) {
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(g.x + 14, g.y + 14, g.w - 28, g.h - 28);
    } else {
      ctx.fillStyle = PALETTE.cornGold;
      ctx.beginPath();
      ctx.arc(g.x + g.w / 2, g.y + g.h / 2, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d3a17';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${world.cornCollected}/3`, g.x + g.w / 2, g.y + g.h / 2 + 6);
    }
    for (const c of world.corn) {
      if (!c.taken) drawCorn(c.x, c.y, true);
    }
    for (const m of world.decoyMarks) {
      ctx.fillStyle = 'rgba(242, 201, 76, 0.85)';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d9a83a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 18 + Math.sin(m.timer * 6) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawFarmer(world.farmer.x, world.farmer.y, world.farmer.angle, world.farmer.state);
    const t = world.turkey;
    drawTurkey(t.x, t.y, t.faceAngle, 1.15, t.hidden, t.invulnerable > 0);
    if (t.hidden) {
      ctx.fillStyle = PALETTE.safe;
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN', t.x, t.y - 62);
    }
  }

  function drawKitchen(world) {
    ctx.fillStyle = PALETTE.kitchenFloor;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.kitchenTile;
    for (let y = 0; y < FIELD.height; y += 80) {
      for (let x = 0; x < FIELD.width; x += 80) {
        if (((x + y) / 80) % 2 === 0) ctx.fillRect(x, y, 80, 80);
      }
    }
    // Table in the middle.
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, 420, 300, 440, 130, 12);
    ctx.fill();
    ctx.fillStyle = '#a06a3f';
    roundRect(ctx, 430, 308, 420, 114, 8);
    ctx.fill();
    // Oven, glowing hot.
    const o = world.oven;
    const glow = 0.5 + Math.sin(world.elapsed * 5) * 0.2;
    ctx.fillStyle = `rgba(255, 122, 47, ${glow})`;
    roundRect(ctx, o.x - 12, o.y - 12, o.w + 24, o.h + 24, 14);
    ctx.fill();
    ctx.fillStyle = '#3a3a3a';
    roundRect(ctx, o.x, o.y, o.w, o.h, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenGlow;
    roundRect(ctx, o.x + 18, o.y + 30, o.w - 36, o.h - 55, 8);
    ctx.fill();
    ctx.fillStyle = '#fff3d8';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT', o.x + o.w / 2, o.y + o.h - 8);
    // Carving knife patrol.
    const k = world.knife;
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.dir > 0 ? 0.3 : Math.PI - 0.3);
    ctx.fillStyle = PALETTE.knifeSteel;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(52, 0);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a4a26';
    ctx.fillRect(-34, -7, 34, 14);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(18, -4);
    ctx.lineTo(40, 0);
    ctx.lineTo(18, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#e5534b';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', k.x, k.y - 34);
    // Back door.
    ctx.fillStyle = PALETTE.gateGreen;
    roundRect(ctx, 1190, 40, 70, 90, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(1200, 50, 50, 70);
    ctx.fillStyle = PALETTE.gateGreen;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OUT', 1225, 92);
    const t = world.turkey;
    drawTurkey(t.x, t.y, t.faceAngle, 1.15, false, t.invulnerable > 0);
  }

  function drawSprint(sprint, elapsed) {
    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun + clouds.
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const cx of [200, 520, 860]) {
      ctx.beginPath();
      ctx.ellipse(cx + (elapsed * 8 % 60), 120, 60, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Woods at the far end (the goal).
    ctx.fillStyle = '#3f6b2f';
    for (let i = 0; i < 6; i += 1) {
      const tx = 1180 + i * 14;
      ctx.beginPath();
      ctx.moveTo(tx - 26, 600);
      ctx.lineTo(tx, 430 - (i % 2) * 30);
      ctx.lineTo(tx + 26, 600);
      ctx.closePath();
      ctx.fill();
    }
    // Ground.
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, SPRINT.groundY, FIELD.width, FIELD.height - SPRINT.groundY);
    ctx.fillStyle = PALETTE.dirt;
    ctx.fillRect(0, SPRINT.groundY, FIELD.width, 26);
    // Corn pickups.
    for (const c of sprint.corn) {
      if (c.taken) continue;
      const sx = 300 + (c.x - sprint.distance);
      if (sx < -40 || sx > FIELD.width + 40) continue;
      drawCorn(sx, c.y, false);
    }
    // Obstacles.
    for (const ob of sprint.obstacles) {
      const sx = 300 + (ob.x - sprint.distance);
      if (sx < -80 || sx > FIELD.width + 80) continue;
      if (ob.kind === 'fence') {
        ctx.fillStyle = PALETTE.fence;
        ctx.fillRect(sx - 30, SPRINT.groundY - 62, 8, 62);
        ctx.fillRect(sx + 22, SPRINT.groundY - 62, 8, 62);
        ctx.fillRect(sx - 34, SPRINT.groundY - 58, 68, 8);
        ctx.fillRect(sx - 34, SPRINT.groundY - 34, 68, 8);
      } else if (ob.kind === 'bale') {
        drawHaystack(sx, SPRINT.groundY - 10, 34);
      } else if (ob.kind === 'puddle') {
        ctx.fillStyle = '#5b7fa6';
        ctx.beginPath();
        ctx.ellipse(sx, SPRINT.groundY + 4, 44, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.ellipse(sx - 12, SPRINT.groundY + 2, 18, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Washing line — duck under it.
        ctx.strokeStyle = '#5d3a17';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx - 44, SPRINT.groundY - 108);
        ctx.lineTo(sx + 44, SPRINT.groundY - 108);
        ctx.stroke();
        ctx.fillStyle = '#fdf3d8';
        ctx.fillRect(sx - 30, SPRINT.groundY - 108, 20, 26);
        ctx.fillStyle = '#e5534b';
        ctx.fillRect(sx - 4, SPRINT.groundY - 108, 20, 26);
        ctx.fillStyle = '#4a6fa5';
        ctx.fillRect(sx + 22, SPRINT.groundY - 108, 20, 26);
      }
    }
    // The farmer, big and close behind.
    const farmerX = 300 - sprint.gap;
    ctx.save();
    ctx.translate(farmerX, SPRINT.groundY);
    ctx.scale(1.5, 1.5);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.beginPath();
    ctx.ellipse(0, -46, 26, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -84, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, -94, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -100, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Running legs.
    const swing = Math.sin(elapsed * 14) * 14;
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(-10 + swing, 0);
    ctx.moveTo(0, -18);
    ctx.lineTo(10 - swing, 0);
    ctx.stroke();
    ctx.restore();
    // Turkey, running — upright in the side view.
    const feetY = SPRINT.groundY - sprint.turkeyY;
    const bob = sprint.turkeyY > 0 ? 0 : Math.abs(Math.sin(elapsed * 14)) * 5;
    drawTurkey(300, feetY - bob, -Math.PI / 2, sprint.ducking ? 0.95 : 1.15, false, sprint.invulnerable > 0);
    // Progress bar to the woods, below the HUD.
    const progress = Math.min(1, sprint.distance / SPRINT.distance);
    ctx.fillStyle = 'rgba(43,29,18,0.35)';
    roundRect(ctx, 340, 78, 600, 14, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.cornGold;
    roundRect(ctx, 340, 78, 600 * progress, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#3f6b2f';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('WOODS', 950, 92);
  }

  function drawHud(state, phase, best) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 12, 12, 1256, 54, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.panelText;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    const stage = phase === 1 ? 'FARMYARD' : phase === 2 ? 'KITCHEN' : 'THE GREAT ESCAPE RUN';
    ctx.fillText(stage, 28, 46);
    // Lives as hearts.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < state.lives ? '#e5534b' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      const hx = 330 + i * 34;
      ctx.arc(hx, 36, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.panelText;
    ctx.font = 'bold 20px system-ui, sans-serif';
    // Corn 0/3 with a gold dot.
    ctx.fillStyle = PALETTE.cornGold;
    ctx.beginPath();
    ctx.arc(480, 38, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.panelText;
    ctx.fillText(`${state.cornCollected}/3`, 496, 45);
    // Decoys.
    ctx.fillText(`Decoys ${state.decoys}`, 570, 45);
    // Stamina bar (stealth phases).
    if (phase !== 3) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      roundRect(ctx, 700, 28, 150, 16, 8);
      ctx.fill();
      ctx.fillStyle = state.stamina > 30 ? '#7fd08a' : '#e5534b';
      roundRect(ctx, 700, 28, 150 * (state.stamina / 100), 16, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.panelText;
      ctx.fillText('STAMINA', 860, 45);
    }
    // Alert state chip.
    const alertText = phase === 3 ? 'RUN!' : phase === 2 ? 'KITCHEN' : state.alert === 'chase' ? 'SPOTTED!' : state.alert === 'search' ? 'SEARCHING…' : 'HIDDEN?';
    ctx.fillStyle = state.alert === 'chase' ? '#e5534b' : state.alert === 'search' ? '#f2c94c' : 'rgba(255,255,255,0.25)';
    roundRect(ctx, 1000, 24, 120, 28, 14);
    ctx.fill();
    ctx.fillStyle = state.alert === 'search' ? '#2b1d12' : '#fdf3d8';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(alertText, 1060, 43);
    ctx.textAlign = 'left';
    // Score + best.
    ctx.fillStyle = PALETTE.panelText;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`Score ${state.score}`, 1140, 45);
    if (state.messageTimer > 0) {
      ctx.fillStyle = 'rgba(43,29,18,0.82)';
      roundRect(ctx, 340, 80, 600, 40, 10);
      ctx.fill();
      ctx.fillStyle = '#fdf3d8';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.message, 640, 107);
      ctx.textAlign = 'left';
    }
  }

  function panelBox(x, y, w, h) {
    ctx.fillStyle = 'rgba(43, 29, 18, 0.88)';
    roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.cornGold;
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, 16);
    ctx.stroke();
  }

  function drawTitle(state, best) {
    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 560, FIELD.width, 160);
    drawHaystack(180, 600, 70);
    drawHaystack(1100, 610, 64);
    drawTurkey(640, 470, -Math.PI / 2, 1.6, false, false);
    panelBox(340, 60, 600, 210);
    ctx.fillStyle = '#fdf3d8';
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE GREAT', 640, 130);
    ctx.fillText('GOBBLE ESCAPE', 640, 190);
    ctx.fillStyle = PALETTE.cornGold;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Steal the corn. Dodge the knife. Outrun the farmer.', 640, 236);
    ctx.fillStyle = '#2b1d12';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Move: WASD / arrows / click  •  Sprint: Shift  •  Decoy: C', 640, 560);
    ctx.fillText('Jump: Space  •  Duck: Down  •  Pause: P', 640, 592);
    ctx.fillStyle = '#fdf3d8';
    ctx.font = 'bold 26px system-ui, sans-serif';
    const pulse = 0.7 + Math.sin(state.elapsed * 4) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillText('Press Space or click to start', 640, 660);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.fillStyle = '#2b1d12';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(`Best score: ${best}`, 640, 300);
    }
    ctx.textAlign = 'left';
  }

  function drawEnd(state, best, escaped) {
    ctx.fillStyle = escaped ? '#3f6b2f' : '#5d2320';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    if (escaped) {
      drawTurkey(640, 380, -Math.PI / 2, 1.8, false, false);
      for (let i = 0; i < 5; i += 1) {
        const tx = 200 + i * 220;
        ctx.fillStyle = '#2c4f22';
        ctx.beginPath();
        ctx.moveTo(tx - 30, 560);
        ctx.lineTo(tx, 440);
        ctx.lineTo(tx + 30, 560);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      drawFarmer(640, 380, -Math.PI / 2, 'chase');
    }
    panelBox(390, 60, 500, 200);
    ctx.fillStyle = '#fdf3d8';
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 130);
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(
      escaped ? 'Thanksgiving is safe... for now.' : 'Caught by the farmer!',
      640,
      172,
    );
    ctx.fillText(`Score ${state.score}   •   Corn ${state.cornCollected}/3   •   Best ${best}`, 640, 212);
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Press R or click to play again', 640, 640);
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2b1d12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    fit();
    const shakeX = state.shake ? (Math.random() - 0.5) * state.shake * 18 : 0;
    const shakeY = state.shake ? (Math.random() - 0.5) * state.shake * 18 : 0;
    ctx.translate(shakeX, shakeY);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    if (screen === SCREEN_OVER) {
      drawEnd(state, best, false);
      return;
    }
    if (screen === SCREEN_ESCAPED) {
      drawEnd(state, best, true);
      return;
    }
    if (state.phase === 1) drawFarm(state.stealth);
    else if (state.phase === 2) drawKitchen(state.stealth);
    else drawSprint(state.sprint, state.elapsed);
    drawHud(state, state.phase, best);
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      panelBox(440, 280, 400, 140);
      ctx.fillStyle = '#fdf3d8';
      ctx.font = 'bold 44px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', 640, 340);
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText('Press P or click to continue', 640, 382);
      ctx.textAlign = 'left';
    }
  }

  return { draw };
}
