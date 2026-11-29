// Gobble Dash: the Great Turkey Escape.
// config.js: every number that tunes the game in one place.

export const VIEW = { width: 1280, height: 800 };
export const GROUND_Y = 700;
export const GOAL_DISTANCE = 1400;

export const TURKEY = {
  x: 420,
  width: 64,
  height: 78,
  duckHeight: 44,
  jumpVelocity: -950,
  gravity: 2600,
  sprintBonus: 130,
  slowPenalty: 110,
};

export const FARMER = {
  startGap: 230,
  maxGap: 330,
  catchGap: 0,
  dangerGap: 90,
  baseSpeed: 232,
  speedPerStage: 18,
  stumbleGain: 25,
};

export const RUN = {
  baseSpeed: 265,
  speedPerStage: 34,
  stumbleSeconds: 0.4,
  invincibleSeconds: 1.6,
  startLives: 3,
};

export const STAGES = [
  { name: 'THE FARMYARD', from: 0, to: 450, sky: ['#ffd9a0', '#ff9e5e'], ground: '#8a5a2b' },
  { name: 'THE BARN', from: 450, to: 950, sky: ['#e8b06a', '#b25a2e'], ground: '#6e4520' },
  { name: 'THE KITCHEN', from: 950, to: 1400, sky: ['#f7c873', '#d97b2f'], ground: '#7a3b22' },
];

export const SCORE = { perMetre: 1, corn: 50, goldenCorn: 150, feather: 0, stageBonus: 200 };

export const SPAWN = {
  minGapPx: 330,
  maxGapPx: 560,
  cornChance: 0.55,
  goldenChance: 0.1,
  featherChance: 0.06,
};
