// Phases 1 and 2 — the top-down farmyard stealth and the kitchen.
// Owns the turkey, the corn, the gate, the hiding spots, the oven hot zone
// and the patrolling carving knife. The farmer AI lives in farmer.js.

import { CORN_NEEDED, DECOYS_START, FARMER, KITCHEN, LIVES, TURKEY } from './config.js';
import { ACTION_DECOY } from './input.js';
import { createFarmer, lureFarmer, updateFarmer } from './farmer.js';

export const PHASE_FARM = 1;
export const PHASE_KITCHEN = 2;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function circleHitsRect(cx, cy, r, rect) {
  const nx = clamp(cx, rect.x, rect.x + rect.w);
  const ny = clamp(cy, rect.y, rect.y + rect.h);
  return Math.hypot(cx - nx, cy - ny) < r;
}

export function createStealthWorld() {
  const haystacks = [
    { x: 250, y: 300, r: 62 },
    { x: 620, y: 180, r: 58 },
    { x: 950, y: 380, r: 62 },
    { x: 420, y: 540, r: 58 },
    { x: 1080, y: 170, r: 54 },
  ];
  const bushes = [
    { x: 150, y: 560, r: 48 },
    { x: 820, y: 560, r: 48 },
    { x: 1180, y: 520, r: 44 },
  ];
  const barn = { x: 60, y: 60, w: 190, h: 130 };
  const corn = [
    { x: 300, y: 120, taken: false },
    { x: 1150, y: 300, taken: false },
    { x: 700, y: 620, taken: false },
  ];
  const gate = { x: 1190, y: 90, w: 70, h: 90 };
  const farmer = createFarmer(
    [
      { x: 500, y: 250 },
      { x: 900, y: 250 },
      { x: 900, y: 520 },
      { x: 350, y: 480 },
    ],
    500,
    250,
  );
  return {
    phase: PHASE_FARM,
    turkey: { x: 150, y: 650, hidden: false, invulnerable: 0, faceAngle: -Math.PI / 2 },
    farmer,
    haystacks,
    bushes,
    barn,
    corn,
    cornCollected: 0,
    gate,
    gateOpen: false,
    decoys: DECOYS_START,
    decoyMarks: [],
    lives: LIVES,
    score: 0,
    stamina: TURKEY.staminaMax,
    alert: 'calm',
    oven: { x: 90, y: 90, w: 210, h: 130 },
    ovenTimer: 0,
    knife: { x: 640, y: 360, dir: 1, minX: 380, maxX: 900 },
    knifeHitTimer: 0,
    shake: 0,
    message: '',
    messageTimer: 0,
    elapsed: 0,
    steps: 0,
  };
}

function blockersOf(world) {
  const list = [{ kind: 'rect', ...world.barn }];
  for (const h of world.haystacks) list.push({ kind: 'circle', x: h.x, y: h.y, r: h.r * 0.8 });
  return list;
}

function resolveSolids(world) {
  const t = world.turkey;
  if (circleHitsRect(t.x, t.y, TURKEY.radius * 0.8, world.barn)) {
    // Push the turkey out of the barn along the smallest overlap.
    const left = t.x - (world.barn.x - TURKEY.radius * 0.8);
    const right = world.barn.x + world.barn.w + TURKEY.radius * 0.8 - t.x;
    const top = t.y - (world.barn.y - TURKEY.radius * 0.8);
    const bottom = world.barn.y + world.barn.h + TURKEY.radius * 0.8 - t.y;
    const min = Math.min(left, right, top, bottom);
    if (min === left) t.x = world.barn.x - TURKEY.radius * 0.8;
    else if (min === right) t.x = world.barn.x + world.barn.w + TURKEY.radius * 0.8;
    else if (min === top) t.y = world.barn.y - TURKEY.radius * 0.8;
    else t.y = world.barn.y + world.barn.h + TURKEY.radius * 0.8;
  }
  t.x = clamp(t.x, 40, 1240);
  t.y = clamp(t.y, 90, 680);
}

function updateHiding(world) {
  const t = world.turkey;
  t.hidden = false;
  for (const h of [...world.haystacks, ...world.bushes]) {
    if (Math.hypot(t.x - h.x, t.y - h.y) < h.r * 0.75) {
      t.hidden = true;
      return;
    }
  }
}

function flashMessage(world, text, seconds) {
  world.message = text;
  world.messageTimer = seconds;
}

// Returns an event bag: { caught, hit, phaseDone, corn, gateOpened, spotted, lost }
export function updateStealth(world, input, dt, audio) {
  const events = {};
  const t = world.turkey;
  world.elapsed += dt;
  if (world.messageTimer > 0) world.messageTimer -= dt;
  if (t.invulnerable > 0) t.invulnerable -= dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 3);

  const dir = input.direction();
  let mx = dir.x;
  let my = dir.y;
  if (dir.target) {
    const dx = dir.target.x - t.x;
    const dy = dir.target.y - t.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 14) {
      mx = dx / dist;
      my = dy / dist;
    } else {
      mx = 0;
      my = 0;
      input.clearTarget();
    }
  }
  const moving = mx !== 0 || my !== 0;
  const wantSprint = input.sprinting() && world.stamina > 1 && moving;
  const speed = wantSprint ? TURKEY.sprintSpeed : TURKEY.walkSpeed;
  if (wantSprint) {
    world.stamina = Math.max(0, world.stamina - TURKEY.staminaDrain * dt);
  } else {
    world.stamina = Math.min(TURKEY.staminaMax, world.stamina + TURKEY.staminaRegen * dt);
  }
  if (moving) {
    t.x += mx * speed * dt;
    t.y += my * speed * dt;
    t.faceAngle = Math.atan2(my, mx);
    world.steps += 1;
    if (world.steps % 24 === 0) audio.step();
  }
  resolveSolids(world);
  updateHiding(world);

  const actions = input.takeActions(ACTION_DECOY);
  if (actions & ACTION_DECOY && world.decoys > 0 && world.phase === PHASE_FARM) {
    // Drop a corn decoy at the turkey's feet; the farmer goes to search it.
    world.decoys -= 1;
    world.decoyMarks.push({ x: t.x, y: t.y, timer: 6 });
    lureFarmer(world.farmer, t.x, t.y);
    audio.decoy();
    flashMessage(world, 'Decoy dropped — the farmer goes to look!', 2);
    events.decoy = true;
  }
  for (const mark of world.decoyMarks) mark.timer -= dt;
  world.decoyMarks = world.decoyMarks.filter((m) => m.timer > 0);

  if (world.phase === PHASE_FARM) {
    for (const c of world.corn) {
      if (!c.taken && Math.hypot(t.x - c.x, t.y - c.y) < TURKEY.radius + 26) {
        c.taken = true;
        world.cornCollected += 1;
        world.score += 100;
        world.farmer.speedBoost += FARMER.speedPerCorn;
        audio.pickup();
        events.corn = true;
        if (world.cornCollected >= CORN_NEEDED) {
          world.gateOpen = true;
          audio.gate();
          flashMessage(world, 'Gate unlocked! Slip into the kitchen!', 3);
          events.gateOpened = true;
        } else {
          flashMessage(world, `Golden corn ${world.cornCollected}/${CORN_NEEDED} — the farmer speeds up!`, 2);
        }
      }
    }
    const farmerEvents = {};
    updateFarmer(world.farmer, t, blockersOf(world), dt, farmerEvents);
    if (farmerEvents.spotted) {
      audio.alert();
      world.shake = 0.5;
      events.spotted = true;
    }
    if (farmerEvents.lost) events.lost = true;
    if (farmerEvents.caught && t.invulnerable <= 0) {
      events.caught = true;
    }
    world.alert = world.farmer.state;
    if (world.gateOpen && t.x > world.gate.x - 10 && t.y < world.gate.y + world.gate.h + 10) {
      world.phase = PHASE_KITCHEN;
      t.x = 150;
      t.y = 620;
      t.invulnerable = TURKEY.invulnerable;
      world.farmer.x = 640;
      world.farmer.y = 200;
      flashMessage(world, 'The kitchen! Dodge the oven and the knife — reach the back door!', 3);
      events.kitchen = true;
    }
  } else {
    // Kitchen: the oven glows hot and the carving knife patrols the middle.
    world.alert = 'kitchen';
    const inOven =
      t.x > world.oven.x && t.x < world.oven.x + world.oven.w &&
      t.y > world.oven.y && t.y < world.oven.y + world.oven.h;
    if (inOven && t.invulnerable <= 0) {
      world.ovenTimer += dt;
      if (world.ovenTimer > 0.25) audio.sizzle();
      if (world.ovenTimer >= KITCHEN.ovenDrainInterval) {
        world.ovenTimer = 0;
        events.hit = true;
        world.shake = 0.6;
        audio.thud();
        t.invulnerable = TURKEY.invulnerable;
        t.x = 150;
        t.y = 620;
      }
    } else {
      world.ovenTimer = 0;
    }
    world.knife.x += world.knife.dir * KITCHEN.knifeSpeed * dt;
    if (world.knife.x > world.knife.maxX) world.knife.dir = -1;
    if (world.knife.x < world.knife.minX) world.knife.dir = 1;
    if (world.knifeHitTimer > 0) world.knifeHitTimer -= dt;
    if (
      world.knifeHitTimer <= 0 && t.invulnerable <= 0 &&
      Math.hypot(t.x - world.knife.x, t.y - world.knife.y) < TURKEY.radius + KITCHEN.knifeRadius
    ) {
      world.knifeHitTimer = 1.2;
      events.hit = true;
      world.shake = 0.7;
      audio.thud();
      t.invulnerable = TURKEY.invulnerable;
      t.x = 150;
      t.y = 620;
    }
    // Back door at the top-right of the kitchen.
    if (t.x > 1180 && t.y < 130) {
      events.phaseDone = true;
    }
  }
  return events;
}

export function applyHit(world) {
  world.lives -= 1;
  world.turkey.invulnerable = TURKEY.invulnerable;
}
