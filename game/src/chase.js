// Phase 3 — The Great Escape Run: a side-view chase sprint out the back door.
// The turkey auto-runs toward the woods while the farmer gains on every
// stumble. Jump fences, hay bales and puddles; duck under washing lines.

import { SPRINT, TURKEY } from './config.js';
import { ACTION_JUMP } from './input.js';

export function createSprint(rng) {
  const obstacles = [];
  let x = 700;
  while (x < SPRINT.distance - 350) {
    const roll = rng();
    const kind = roll < 0.34 ? 'fence' : roll < 0.62 ? 'bale' : roll < 0.82 ? 'puddle' : 'line';
    obstacles.push({ x, kind, passed: false, hit: false });
    x += 390 + rng() * 300;
  }
  const corn = [];
  for (let i = 0; i < 10; i += 1) {
    corn.push({ x: 500 + i * 220 + rng() * 90, y: SPRINT.groundY - 90 - rng() * 90, taken: false });
  }
  return {
    distance: 0,
    turkeyY: 0,
    turkeyVy: 0,
    ducking: false,
    gap: SPRINT.farmerGapStart,
    obstacles,
    corn,
    cornPicked: 0,
    stumbles: 0,
    invulnerable: 0,
    shake: 0,
    finished: false,
    time: 0,
  };
}

function turkeyFeetY(sprint) {
  return SPRINT.groundY - sprint.turkeyY;
}

// Returns events: { jump, stumble, corn, escaped, caught }
export function updateSprint(sprint, input, dt, audio, lives) {
  const events = {};
  sprint.time += dt;
  if (sprint.invulnerable > 0) sprint.invulnerable -= dt;
  if (sprint.shake > 0) sprint.shake = Math.max(0, sprint.shake - dt * 3);

  const actions = input.takeActions(ACTION_JUMP);
  const onGround = sprint.turkeyY <= 0;
  if ((actions & ACTION_JUMP) && onGround) {
    sprint.turkeyVy = SPRINT.jumpSpeed;
    audio.jump();
    events.jump = true;
  }
  sprint.ducking = input.ducking() && onGround;

  if (!onGround || sprint.turkeyVy > 0) {
    sprint.turkeyVy -= SPRINT.gravity * dt;
    sprint.turkeyY += sprint.turkeyVy * dt;
    if (sprint.turkeyY <= 0) {
      sprint.turkeyY = 0;
      sprint.turkeyVy = 0;
    }
  }

  sprint.distance += SPRINT.runSpeed * dt;
  sprint.gap = Math.min(SPRINT.farmerGapMax, sprint.gap + SPRINT.gapRegen * dt);

  const feetY = turkeyFeetY(sprint);
  const turkeyX = 300;
  for (const ob of sprint.obstacles) {
    const screenX = turkeyX + (ob.x - sprint.distance);
    if (!ob.passed && screenX < turkeyX - 60) {
      ob.passed = true;
    }
    if (ob.hit || Math.abs(screenX - turkeyX) > 46) continue;
    let clears = false;
    if (ob.kind === 'fence' || ob.kind === 'bale') clears = sprint.turkeyY > 62;
    else if (ob.kind === 'puddle') clears = sprint.turkeyY > 30;
    else if (ob.kind === 'line') clears = sprint.ducking;
    if (!clears && sprint.invulnerable <= 0) {
      ob.hit = true;
      sprint.stumbles += 1;
      sprint.gap -= SPRINT.stumbleCost;
      sprint.invulnerable = 1.6;
      sprint.shake = 0.7;
      audio.thud();
      events.stumble = true;
    }
  }
  for (const c of sprint.corn) {
    const screenX = turkeyX + (c.x - sprint.distance);
    if (!c.taken && Math.abs(screenX - turkeyX) < 44 && Math.abs(c.y - feetY) < 70) {
      c.taken = true;
      sprint.cornPicked += 1;
      audio.pickup();
      events.corn = true;
    }
  }

  if (sprint.gap <= 0) {
    events.caught = true;
    return events;
  }
  if (sprint.distance >= SPRINT.distance) {
    sprint.finished = true;
    events.escaped = true;
  }
  return events;
}

export function sprintProgress(sprint) {
  return Math.min(1, sprint.distance / SPRINT.distance);
}

export function turkeyScreenX() {
  return 300;
}
