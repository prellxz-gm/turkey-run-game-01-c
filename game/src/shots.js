// Deterministic staged scenes for screenshots: ?shot=title|play|chase|end
// (with &seed=N) paints one fixed scene instead of running the loop, then
// sets window.__shotReady. Each scene is built from the real game state so
// the screenshots are renders of the game itself.

import { createStealthWorld } from './stealth.js';
import { createSprint } from './chase.js';

function rngFrom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function stageShot(name, seed) {
  const rng = rngFrom(seed);
  const stealth = createStealthWorld();
  const base = {
    phase: 1,
    stealth,
    sprint: null,
    elapsed: 12,
    lives: 3,
    cornCollected: 0,
    decoys: 3,
    stamina: 82,
    alert: 'calm',
    score: 0,
    message: '',
    messageTimer: 0,
    shake: 0,
  };

  if (name === 'title') {
    return { state: base, screen: 'title', best: 1250 };
  }
  if (name === 'play') {
    // Mid-stealth: one corn collected, farmer mid-chase with the cone on the
    // turkey, turkey tucked near a haystack.
    stealth.corn[0].taken = true;
    stealth.cornCollected = 1;
    stealth.turkey.x = 320;
    stealth.turkey.y = 330;
    stealth.turkey.faceAngle = 0.6;
    stealth.farmer.x = 560;
    stealth.farmer.y = 330;
    stealth.farmer.angle = Math.PI;
    stealth.farmer.state = 'chase';
    return {
      state: { ...base, cornCollected: 1, score: 100, alert: 'chase', stamina: 64, message: 'Spotted! Break line of sight!', messageTimer: 2 },
      screen: 'play',
      best: 1250,
    };
  }
  if (name === 'chase') {
    const sprint = createSprint(rng);
    sprint.distance = 1500;
    sprint.gap = 150;
    sprint.cornPicked = 4;
    return {
      state: { ...base, phase: 3, sprint, score: 640, cornCollected: 3, decoys: 1, alert: 'chase', lives: 2 },
      screen: 'play',
      best: 1250,
    };
  }
  // end: escaped.
  const sprint = createSprint(rng);
  sprint.distance = 2600;
  sprint.finished = true;
  return {
    state: { ...base, phase: 3, sprint, score: 1840, cornCollected: 3, decoys: 1, lives: 2, alert: 'chase' },
    screen: 'escaped',
    best: 1840,
  };
}
