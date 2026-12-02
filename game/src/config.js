// Genteng Panas — tuning constants. One place, every number the world
// and the renderer agree on, so a balance change never drifts apart.
export const FIELD = { width: 960, height: 640 };
export const STEP = 1 / 60;

export const PADDLE = {
  y: 600,
  width: 132,
  wideWidth: 198,
  height: 14,
  speed: 640,
  wideSeconds: 12,
};

export const BALL = {
  radius: 8,
  speedBase: 380,
  speedPerWave: 22,
  maxSpeed: 560,
  serveVx: 150,
};

export const TILE = {
  width: 72,
  height: 26,
  gapX: 8,
  gapY: 10,
  top: 92,
  // score per tile type, before the combo multiplier
  score: { biasa: 10, keras: 15, emas: 50, bara: 25 },
  // hits a tile takes before it breaks
  hp: { biasa: 1, keras: 2, emas: 3, bara: 1 },
};

export const COMBO = { max: 5, windowSeconds: 4 };

export const POWER = {
  fallSpeed: 170,
  radius: 13,
  dropChance: 0.22,
  slowSeconds: 10,
  // weights when a power-up drops (nyawa rerolls to lebar at full lives)
  weights: { lebar: 0.3, ganda: 0.25, lambat: 0.25, nyawa: 0.2 },
};

export const GAME = {
  startLives: 3,
  maxLives: 5,
  waveBonus: 200,
  maxWave: 5,
};

// Bara tiles explode: neighbours within this many columns/rows also break.
export const BARA_BLAST = 1;
