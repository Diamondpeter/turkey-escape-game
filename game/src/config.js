// Every tuning number and colour in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. Gobble Dash is a side-scrolling runner: the turkey holds
// its ground near the left while the farm scrolls past, and the farmer chases
// from behind — every stumble lets him gain.

export const FIELD = { width: 1280, height: 720, groundY: 648 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const PLAYER = {
  x: 230,
  width: 64,
  height: 56,
  slideHeight: 30,
  jumpVelocity: 1050,
  gravity: 2400,
  invulnerable: 1.6,
};

export const LIVES = 3;

/** Yards of farm to cross before the turkey is free. */
export const FREEDOM_YARDS = 1000;
/** Pixels that make one yard of distance. */
export const PX_PER_YARD = 12;

export const RUN = {
  speedStart: 330,
  speedPerLevel: 20,
  speedMax: 520,
  /** Seconds of play per level; speeds stop growing at the last level. */
  levelSeconds: 14,
  maxLevel: 10,
};

/** The farmer's gap behind the turkey, 0 (caught) to 1 (far behind). */
export const FARMER = {
  startGap: 0.6,
  hitLoss: 0.22,
  puddleLoss: 0.12,
  recoverPerSecond: 0.015,
};

/** Obstacle kinds. */
export const KIND_FENCE = 0;
export const KIND_HAY = 1;
export const KIND_OVEN = 2;
export const KIND_KNIFE_FLY = 3;
export const KIND_PUDDLE = 4;
export const KIND_CORN = 5;
export const KIND_DRUMSTICK = 6;

export const OBSTACLE = {
  fence: { width: 26, height: 78 },
  hay: { width: 72, height: 56 },
  oven: { width: 86, height: 98 },
  knifeFly: { width: 92, height: 26, heightAboveGround: 92 },
  puddle: { width: 96, height: 12 },
  corn: { size: 28 },
  drumstick: { size: 34 },
  /** Seconds between spawns, shrinking with level. */
  spawnInterval: 1.15,
  spawnIntervalScale: 0.93,
  minInterval: 0.55,
  /** Chance a spawn is a pickup instead of a hazard. */
  pickupChance: 0.34,
  drumstickChance: 0.12,
};

export const SCORE = {
  corn: 10,
  drumstick: 50,
  cleared: 5,
};

/** How many world objects can exist at once; the pool is allocated once. */
export const POOL_SIZE = 48;

export const PALETTE = {
  skyTop: '#2b1e4a',
  skyMid: '#b8452f',
  skyLow: '#ff9a4d',
  sun: '#ffd97a',
  sunGlow: 'rgba(255, 190, 90, 0.45)',
  hillFar: '#5a2f4d',
  hillNear: '#3c2240',
  barn: '#4a2430',
  barnRoof: '#331722',
  tree: '#2e1d33',
  groundTop: '#7a9a3d',
  ground: '#8a5a2e',
  groundDark: '#6e4522',
  fenceWood: '#7d4f27',
  hay: '#e8b93c',
  hayDark: '#c99a26',
  oven: '#3a3f4a',
  ovenDoor: '#22252c',
  fire: '#ff8c1a',
  fireCore: '#ffd23e',
  knifeBlade: '#d7dce4',
  knifeEdge: '#f4f7fa',
  knifeHandle: '#5a2d16',
  puddle: '#4d8fd1',
  corn: '#f2c94c',
  cornHusk: '#5d9a3d',
  drumstick: '#a05a28',
  turkeyBody: '#8a5230',
  turkeyDark: '#6b3d22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c95f2e', '#8a4a1e'],
  turkeyHead: '#d95f4b',
  turkeyHeadBlue: '#5a7fb5',
  beak: '#f2b234',
  wattle: '#e5534b',
  farmerShirt: '#c23b2e',
  farmerOveralls: '#2e5d8a',
  farmerHat: '#e8c93c',
  farmerSkin: '#e8b88a',
  panel: 'rgba(20, 12, 24, 0.82)',
  text: '#fff3df',
  muted: '#e8c9a0',
  gold: '#ffd23e',
  danger: '#ff4d3d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
