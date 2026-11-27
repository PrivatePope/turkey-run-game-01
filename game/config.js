// config.js — every tunable number for Gobble Run, in one place.
export const GAME_CONFIG = {
  width: 1280,
  height: 720,
  groundY: 620,
  gravity: 0.55,
  turkeySpeed: 4.6,
  turkeySprint: 7.4,
  turkeyJump: -13.5,
  staminaMax: 100,
  staminaDrain: 0.9,
  staminaRegen: 0.45,
  lives: 3,
  // Distance (in metres) that ends each stage.
  stageLengths: [300, 300, 300],
  stageNames: ['1 · THE FARMYARD', '2 · THE BARN', '3 · THE KITCHEN'],
  stageHint: [
    'Outrun the farmer! Grab corn, dodge the knives.',
    'Hay bales hide you. Stay low, stay quiet.',
    'The oven is hot and the knives are flying. Almost home!',
  ],
  cornScore: 25,
  escapeBonus: 500,
  // Autumn palette.
  palette: {
    skyTop: '#f7b733',
    skyBottom: '#f4842c',
    barnSkyTop: '#e07840',
    barnSkyBottom: '#8a4b2a',
    kitchenSkyTop: '#5c3a2e',
    kitchenSkyBottom: '#2e1c16',
    ground: '#a8642a',
    groundDark: '#7c4218',
    hay: '#e8b64c',
    corn: '#ffd94a',
    turkeyBody: '#8a5a2b',
    turkeyFeather: '#6b4423',
    farmerShirt: '#3f6fb5',
    farmerOveralls: '#2e4d7a',
    ovenHot: '#ff5a1f',
  },
};

// One seeded random stream, so a screenshot state renders the same every time.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function distanceBetween(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}
