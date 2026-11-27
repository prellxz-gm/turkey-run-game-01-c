// The Great Gobble Escape — every tuning number and colour in one place.
// Logical playfield is a fixed 1280x720 area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** Fixed simulation step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

export const TURKEY = {
  radius: 34,
  walkSpeed: 235,
  sprintSpeed: 345,
  staminaMax: 100,
  staminaDrain: 34,
  staminaRegen: 22,
  invulnerable: 1.6,
};

export const LIVES = 3;
export const CORN_NEEDED = 3;
export const DECOYS_START = 3;

export const FARMER = {
  radius: 30,
  patrolSpeed: 95,
  chaseSpeed: 218,
  searchSpeed: 130,
  catchRadius: 40,
  viewRange: 300,
  viewHalfAngle: 0.62,
  closeSeeRange: 95,
  loseSightTime: 1.1,
  searchTime: 3.2,
  speedPerCorn: 14,
};

export const KITCHEN = {
  knifeSpeed: 170,
  knifeRadius: 26,
  ovenDrainInterval: 1.4,
};

export const SPRINT = {
  distance: 2600,
  runSpeed: 420,
  farmerGapStart: 230,
  farmerGapMax: 260,
  stumbleCost: 50,
  gapRegen: 14,
  gravity: 2100,
  jumpSpeed: 820,
  groundY: 600,
};

export const PALETTE = {
  sky: '#f6c177',
  grass: '#7fae4e',
  grassDark: '#6b9a42',
  dirt: '#c99a5b',
  barnRed: '#a63d2f',
  barnDark: '#7e2c22',
  hay: '#e8c25a',
  hayDark: '#c9a13c',
  bush: '#4e7d32',
  fence: '#8a5a2b',
  turkeyBody: '#8a5230',
  turkeyTail: ['#b4552d', '#d2691e', '#e8a33c', '#7a3b1e'],
  turkeyHead: '#5b7fa6',
  wattle: '#e5534b',
  farmerShirt: '#4a6fa5',
  farmerHat: '#e8c25a',
  farmerSkin: '#e8b88a',
  cone: 'rgba(229, 83, 75, 0.30)',
  coneEdge: 'rgba(229, 83, 75, 0.55)',
  kitchenFloor: '#d8c9a3',
  kitchenTile: '#c9b78d',
  ovenGlow: '#ff7a2f',
  knifeSteel: '#d7dde6',
  cornGold: '#f2c94c',
  gateGreen: '#3f9e4d',
  text: '#2b1d12',
  panel: 'rgba(43, 29, 18, 0.82)',
  panelText: '#fdf3d8',
  muted: '#8b93a3',
  danger: '#e5534b',
  safe: '#3f9e4d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-escape.best';
