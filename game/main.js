// main.js — Gobble Run: the game loop, the screens, the scoring and the
// deterministic ?shot= states used for screenshots. Loads every module.
import { GAME_CONFIG, clamp } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, drawWorldBackground, drawWorldObjects } from './world.js';
import { createTurkey, resetTurkey, updateTurkey, nearestBale, hideTurkey, unhideTurkey, drawTurkey } from './turkey.js';
import { createFarmer, resetFarmer, updateFarmer, drawFarmer } from './farmer.js';
import { createHazards, resetHazards, updateHazards, drawHazards, turkeyInOven } from './hazards.js';
import { drawHud, drawTitle, drawStageBanner, drawEndScreen, drawPaused } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot'); // start | play | kitchen | end | caught

const input = createInput(canvas);
const audio = createAudio();
const world = createWorld(20261127);
const turkey = createTurkey();
const farmer = createFarmer();
const hazards = createHazards(20261127);

const state = {
  screen: 'title', // title | play | end | paused
  stage: 0,
  score: 0,
  lives: GAME_CONFIG.lives,
  cornEaten: 0,
  outcome: 'escaped',
  best: 0,
  stageTimer: 0,
  ovenBurnTimer: 0,
  time: 0,
  turkey,
  farmer,
};

try {
  state.best = Number(window.localStorage.getItem('gobble-run-best') || 0);
} catch (err) {
  state.best = 0;
}

function saveBest() {
  if (state.score > state.best) {
    state.best = state.score;
    try { window.localStorage.setItem('gobble-run-best', String(state.best)); } catch (err) { /* storage off */ }
  }
}

function startRun() {
  resetTurkey(turkey);
  resetFarmer(farmer);
  resetHazards(hazards);
  world.resetCorn();
  world.cameraX = 0;
  state.screen = 'play';
  state.stage = 0;
  state.score = 0;
  state.lives = GAME_CONFIG.lives;
  state.cornEaten = 0;
  state.outcome = 'escaped';
  state.stageTimer = 90;
  state.ovenBurnTimer = 0;
  audio.unlock();
  audio.gobble();
}

function endRun(outcome) {
  state.outcome = outcome;
  state.screen = 'end';
  saveBest();
  if (outcome === 'escaped') audio.escaped();
  else audio.caught();
}

function hurtTurkey(kind) {
  if (turkey.invincible > 0) return;
  state.lives -= 1;
  turkey.invincible = 90;
  turkey.x = Math.max(40, turkey.x - 120);
  audio.hurt();
  if (state.lives <= 0) endRun('caught');
}

function collectCorn() {
  for (const corn of world.corns) {
    if (corn.stage !== state.stage || corn.taken) continue;
    const dx = corn.x - turkey.x;
    const dy = corn.y - (turkey.y - 30);
    if (Math.abs(dx) < 44 && Math.abs(dy) < 56) {
      corn.taken = true;
      state.cornEaten += 1;
      state.score += GAME_CONFIG.cornScore;
      audio.pickup();
    }
  }
}

function updatePlay(dt) {
  state.time += dt / 60;
  const jumped = updateTurkey(turkey, input, dt);
  if (jumped) audio.jump();

  // Hiding: press H near a bale to duck in, any move key to pop out.
  const bale = nearestBale(turkey, world, state.stage);
  if (input.wasPressed('KeyH') && bale && !turkey.hidden) {
    hideTurkey(turkey, bale);
    audio.gobble();
    turkey.gobbleTimer = 90;
  }
  if (turkey.hidden && (input.left || input.right || input.jump)) unhideTurkey(turkey);

  updateFarmer(farmer, turkey, state.stage, dt, () => audio.spotted());
  updateHazards(hazards, turkey, state.stage, dt, (kind) => hurtTurkey(kind));

  // Oven burn: standing in the hot zone drains a life every couple of seconds.
  if (turkeyInOven(turkey, world, state.stage) && turkey.invincible <= 0) {
    state.ovenBurnTimer += dt;
    if (state.ovenBurnTimer > 40) {
      state.ovenBurnTimer = 0;
      audio.sizzle();
      hurtTurkey('oven');
    }
  } else {
    state.ovenBurnTimer = 0;
  }

  // Farmer catches the turkey when he corners it and touches it.
  if (farmer.state === 'corner' && Math.abs(farmer.x - turkey.x) < 62 && !turkey.hidden) {
    endRun('caught');
    return;
  }
  // Farmer bumps the turkey in a chase.
  if (farmer.state === 'chase' && Math.abs(farmer.x - turkey.x) < 52 && turkey.invincible <= 0 && !turkey.hidden) {
    hurtTurkey('farmer');
  }

  collectCorn();

  // Score trickles in with distance run.
  state.score += Math.max(0, turkey.vx) * dt * 0.06;

  // Stage progression: reach the end of the stage's stretch.
  if (turkey.x >= world.stageEnd(state.stage)) {
    if (state.stage >= 2) {
      state.score += GAME_CONFIG.escapeBonus;
      endRun('escaped');
      return;
    }
    state.stage += 1;
    state.stageTimer = 120;
    turkey.x = state.stage * 4200 + 160;
    farmer.x = turkey.x - 420;
    farmer.state = 'patrol';
    farmer.stateTimer = 0;
    hazards.knives = [];
    audio.gobble();
    turkey.gobbleTimer = 90;
  }

  // Camera follows the turkey, clamped to the stage.
  const target = clamp(turkey.x - 360, state.stage * 4200, state.stage * 4200 + 4200 - GAME_CONFIG.width);
  world.cameraX += (target - world.cameraX) * 0.12;
  if (state.stageTimer > 0) state.stageTimer -= dt;
}

function drawPlay() {
  const cfg = GAME_CONFIG;
  drawWorldBackground(ctx, state.stage, world.cameraX, state.time);
  drawWorldObjects(ctx, world, state.stage, world.cameraX, state.time);
  drawHazards(ctx, hazards, world.cameraX);
  // Farmer first (behind the turkey when they overlap), then the turkey.
  drawFarmer(ctx, farmer, farmer.x - world.cameraX, farmer.y + 58, state.time);
  drawTurkey(ctx, turkey, turkey.x - world.cameraX, turkey.y + 52, state.time);
  drawHud(ctx, state);
  if (state.stageTimer > 0) drawStageBanner(ctx, state.stage, state.stageTimer);
  if (state.screen === 'paused') drawPaused(ctx);
}

// Pose a fixed, deterministic scene for a screenshot (?shot=...).
// No timers run in these states, so every render is identical.
function poseShot(kind) {
  startRun();
  if (kind === 'start') {
    state.screen = 'title';
    turkey.x = 300;
    turkey.y = GAME_CONFIG.groundY - 52;
    farmer.x = 900;
    farmer.state = 'patrol';
    return;
  }
  if (kind === 'play') {
    state.screen = 'play';
    state.stage = 0;
    state.score = 1450;
    state.cornEaten = 12;
    state.lives = 3;
    turkey.x = 1500;
    turkey.y = GAME_CONFIG.groundY - 52;
    turkey.runCycle = 2.4;
    farmer.x = 1330;
    farmer.state = 'chase';
    farmer.shoutTimer = 90;
    hazards.knives = [
      { x: 1750, y: 180, vy: 5, vx: 0, spin: 0.8, spinSpeed: 0, thrown: false },
      { x: 1950, y: 60, vy: 5, vx: 0, spin: 2.1, spinSpeed: 0, thrown: false },
    ];
    world.corns[3].taken = true;
    world.cameraX = 1140;
    state.stageTimer = 0;
    return;
  }
  if (kind === 'kitchen') {
    state.screen = 'play';
    state.stage = 2;
    state.score = 3125;
    state.cornEaten = 31;
    state.lives = 2;
    turkey.x = 2 * 4200 + 1500;
    turkey.y = GAME_CONFIG.groundY - 52;
    turkey.runCycle = 1.2;
    farmer.x = 2 * 4200 + 1300;
    farmer.state = 'chase';
    farmer.shoutTimer = 90;
    hazards.knives = [
      { x: 2 * 4200 + 1750, y: 240, vy: 2.2, vx: -3.6, spin: 1.4, spinSpeed: 0, thrown: true },
      { x: 2 * 4200 + 1980, y: 120, vy: 5.5, vx: 0, spin: 2.9, spinSpeed: 0, thrown: false },
      { x: 2 * 4200 + 1500, y: 420, vy: 2.2, vx: -3.4, spin: 0.4, spinSpeed: 0, thrown: true },
    ];
    world.cameraX = 2 * 4200 + 1140;
    state.stageTimer = 0;
    return;
  }
  if (kind === 'end' || kind === 'caught') {
    state.screen = 'end';
    state.outcome = kind === 'caught' ? 'caught' : 'escaped';
    state.score = 4275;
    state.cornEaten = 38;
    state.lives = kind === 'caught' ? 0 : 2;
    state.best = 4275;
    turkey.x = 2 * 4200 + 3900;
    return;
  }
}

function draw() {
  ctx.clearRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
  if (state.screen === 'title') {
    drawWorldBackground(ctx, 0, 200, state.time);
    drawWorldObjects(ctx, world, 0, 200, state.time);
    drawFarmer(ctx, farmer, farmer.x - 200 + 700, farmer.y + 58, state.time);
    drawTurkey(ctx, turkey, turkey.x - 200 + 140, turkey.y + 52, state.time);
    drawTitle(ctx, state.time);
  } else if (state.screen === 'play' || state.screen === 'paused') {
    drawPlay();
  } else if (state.screen === 'end') {
    drawWorldBackground(ctx, 0, 200, state.time);
    drawWorldObjects(ctx, world, 0, 200, state.time);
    drawTurkey(ctx, turkey, 1120, GAME_CONFIG.groundY, state.time);
    drawFarmer(ctx, farmer, 160, GAME_CONFIG.groundY, state.time);
    drawEndScreen(ctx, state);
  }
}

function frame() {
  const dt = 1; // fixed step: the game runs the same on every machine
  state.time += 0.016;
  if (input.wasPressed('KeyM')) audio.toggleMute();
  if (!shot) {
    if (state.screen === 'title') {
      if (input.wasPressed('Enter') || input.mouseClicked) startRun();
    } else if (state.screen === 'play') {
      if (input.wasPressed('KeyP')) state.screen = 'paused';
      else updatePlay(dt);
    } else if (state.screen === 'paused') {
      if (input.wasPressed('KeyP') || input.wasPressed('Enter')) state.screen = 'play';
    } else if (state.screen === 'end') {
      if (input.wasPressed('KeyR') || input.wasPressed('Enter') || input.mouseClicked) startRun();
    }
  }
  draw();
  input.endFrame();
  requestAnimationFrame(frame);
}

if (shot) {
  // Screenshot mode: pose the scene once and keep rendering it frozen.
  poseShot(shot);
  draw();
  // Keep redrawing the same frozen frame so the canvas stays painted.
  setInterval(draw, 100);
} else {
  requestAnimationFrame(frame);
}
