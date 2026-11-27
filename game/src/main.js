// Boot and the one loop for The Great Gobble Escape.
// Three phases in one run: farmyard stealth (1) -> kitchen (2) -> the great
// escape sprint (3). Title, pause, caught and escaped screens around them.
// ?shot=title|play|chase|end (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady.

import { BEST_KEY, STEP } from './config.js';
import { createAudio } from './audio.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE } from './input.js';
import { createStealthWorld, updateStealth, applyHit } from './stealth.js';
import { createSprint, updateSprint } from './chase.js';
import { createRenderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER, SCREEN_ESCAPED } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, seed);
  let painted = 0;
  function paint() {
    renderer.draw(scene.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let stealth = createStealthWorld();
  let sprint = null;
  let elapsed = 0;
  let score = 0;
  let startTime = 0;

  function state() {
    return {
      phase: sprint ? 3 : stealth.phase,
      stealth,
      sprint,
      elapsed,
      lives: stealth.lives,
      cornCollected: stealth.cornCollected,
      decoys: stealth.decoys,
      stamina: stealth.stamina,
      alert: stealth.alert,
      score,
      message: stealth.message,
      messageTimer: stealth.messageTimer,
      shake: Math.max(stealth.shake, sprint ? sprint.shake : 0),
    };
  }

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    audio.unlock();
    stealth = createStealthWorld();
    sprint = null;
    elapsed = 0;
    score = 0;
    startTime = performance.now();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Collect 3 golden corn, then reach the kitchen gate.');
  }

  function endRun(escaped) {
    const timeBonus = escaped ? Math.max(0, 1200 - Math.floor((performance.now() - startTime) / 1000) * 5) : 0;
    score += timeBonus;
    if (score > best) {
      best = score;
      saveBest(best);
    }
    screen = escaped ? SCREEN_ESCAPED : SCREEN_OVER;
    if (escaped) audio.escape();
    else audio.caught();
    announce(escaped ? `Escaped! Score ${score}. Best ${best}.` : `Caught. Score ${score}. Best ${best}.`);
  }

  function loseLife() {
    applyHit(stealth);
    if (stealth.lives <= 0) endRun(false);
  }

  function handleActions() {
    const actions = input.takeActions(ACTION_CONFIRM | ACTION_PAUSE);
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_ESCAPED) {
        startGame();
        return;
      }
      if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
        return;
      }
    }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function step() {
    elapsed += STEP;
    if (sprint) {
      const events = updateSprint(sprint, input, STEP, audio, stealth.lives);
      if (events.corn) {
        score += 50;
      }
      if (events.stumble) loseLife();
      if (events.escaped) {
        score += 500;
        endRun(true);
      } else if (events.caught) {
        endRun(false);
      }
      return;
    }
    const events = updateStealth(stealth, input, STEP, audio);
    if (events.corn) score += 100;
    if (events.hit) loseLife();
    if (events.caught) {
      stealth.lives = 0;
      endRun(false);
    } else if (events.kitchen) {
      score += 150;
      announce('The kitchen! Dodge the oven and the knife.');
    } else if (events.phaseDone) {
      sprint = createSprint(() => Math.random());
      score += 200;
      announce('Out the back door — run!');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE) {
      elapsed += STEP;
    } else if (screen === SCREEN_PLAY) {
      let guard = 0;
      while (accumulator >= STEP && screen === SCREEN_PLAY && guard < 8) {
        step();
        accumulator -= STEP;
        guard += 1;
      }
      if (guard >= 8) accumulator = 0;
    } else {
      accumulator = 0;
    }
    renderer.draw(state(), screen, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  // R restarts from either end screen.
  window.addEventListener('keydown', (event) => {
    if ((event.key === 'r' || event.key === 'R') && (screen === SCREEN_OVER || screen === SCREEN_ESCAPED)) {
      startGame();
    }
  });

  announce('The Great Gobble Escape. Press Space or click to start.');
  // Debug handle for automated playtesting only: read the live screen and
  // state, and move the turkey. It changes nothing about how the game plays.
  window.__gobble = {
    screen: () => screen,
    state: () => state(),
    teleport: (x, y) => {
      stealth.turkey.x = x;
      stealth.turkey.y = y;
    },
    farmer: () => ({ x: stealth.farmer.x, y: stealth.farmer.y, state: stealth.farmer.state }),
  };
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
