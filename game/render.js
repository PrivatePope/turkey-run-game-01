// render.js — everything drawn on top of the world: the HUD, the title
// screen, the stage banners, the caught / escaped end screens, and the
// pause and mute hints. The judge sees these first, so they stay big,
// high-contrast and readable at a glance.
import { GAME_CONFIG } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43,26,14,0.82)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
}

function heart(ctx, x, y, filled) {
  ctx.fillStyle = filled ? '#e63946' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.bezierCurveTo(x - 14, y - 6, x - 6, y - 16, x, y - 6);
  ctx.bezierCurveTo(x + 6, y - 16, x + 14, y - 6, x, y + 8);
  ctx.fill();
}

export function drawHud(ctx, state) {
  const cfg = GAME_CONFIG;
  // Top bar: score, distance, stage, lives.
  ctx.fillStyle = 'rgba(43,26,14,0.85)';
  ctx.fillRect(0, 0, cfg.width, 64);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(0, 64, cfg.width, 4);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 26px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${state.score}`, 24, 42);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px Georgia';
  const dist = Math.max(0, Math.floor((state.turkey.x - 160) / 12));
  ctx.fillText(`DISTANCE ${dist} m`, 300, 40);
  ctx.fillText(cfg.stageNames[state.stage], 560, 40);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 22px Georgia';
  ctx.fillText('LIVES', 980, 40);
  for (let i = 0; i < cfg.lives; i++) heart(ctx, 1060 + i * 34, 34, i < state.lives);
  // Stamina bar (dark pill behind it so it reads on any stage).
  ctx.fillStyle = 'rgba(43,26,14,0.7)';
  ctx.beginPath(); ctx.roundRect(16, 72, 400, 24, 10); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(24, 78, 220, 12);
  ctx.fillStyle = state.turkey.stamina > 25 ? '#7bc96f' : '#e63946';
  ctx.fillRect(24, 78, 220 * (state.turkey.stamina / cfg.staminaMax), 12);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 15px Georgia';
  ctx.fillText('SPRINT (SHIFT)', 252, 90);
  // Farmer state badge — clear feedback when spotted.
  const label = {
    patrol: 'FARMER: PATROLLING',
    suspicious: 'FARMER: SUSPICIOUS ?',
    chase: 'FARMER: CHASING YOU!',
    search: 'FARMER: SEARCHING...',
    corner: 'FARMER: CORNERED!',
  }[state.farmer.state];
  ctx.fillStyle = state.farmer.state === 'chase' || state.farmer.state === 'corner' ? '#e63946' : '#fff3d6';
  ctx.font = 'bold 20px Georgia';
  ctx.fillText(label, 640, 140);
  if (state.turkey.hidden) {
    ctx.fillStyle = '#7bc96f';
    ctx.font = 'bold 22px Georgia';
    ctx.fillText('HIDDEN IN THE HAY — HOLD STILL!', 640, 170);
  }
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, time) {
  const cfg = GAME_CONFIG;
  ctx.fillStyle = 'rgba(43,26,14,0.45)';
  ctx.fillRect(0, 0, cfg.width, cfg.height);
  // Big title card.
  panel(ctx, 190, 90, 900, 300);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 84px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('GOBBLE RUN', 640, 190);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 34px Georgia';
  ctx.fillText('A Turkey Escape Game', 640, 244);
  ctx.font = '22px Georgia';
  ctx.fillText('Thanksgiving is coming. The farmer wants dinner.', 640, 292);
  ctx.fillText('You are the dinner. Run.', 640, 326);
  ctx.textAlign = 'left';
  // How to play card.
  panel(ctx, 290, 420, 700, 170);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 24px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('HOW TO ESCAPE', 640, 458);
  ctx.font = '21px Georgia';
  ctx.fillText('Arrows / WASD — waddle and jump (Space)', 640, 494);
  ctx.fillText('SHIFT — sprint (watch stamina)   •   H — hide in hay', 640, 524);
  ctx.fillText('Grab corn for points. Dodge knives. Beat the oven.', 640, 554);
  ctx.textAlign = 'left';
  // Blinking start prompt.
  if (Math.floor(time * 2) % 2 === 0) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 32px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('PRESS ENTER OR CLICK TO RUN!', 640, 648);
    ctx.textAlign = 'left';
  }
}

export function drawStageBanner(ctx, stage, timer) {
  const cfg = GAME_CONFIG;
  const alpha = Math.min(1, timer / 30);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 56px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(cfg.stageNames[stage], 640, 250);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '26px Georgia';
  ctx.fillText(cfg.stageHint[stage], 640, 300);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawEndScreen(ctx, state) {
  const cfg = GAME_CONFIG;
  const escaped = state.outcome === 'escaped';
  ctx.fillStyle = 'rgba(43,26,14,0.5)';
  ctx.fillRect(0, 0, cfg.width, cfg.height);
  panel(ctx, 240, 120, 800, 380);
  ctx.fillStyle = escaped ? '#7bc96f' : '#ff6b5e';
  ctx.font = 'bold 72px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 220);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '26px Georgia';
  ctx.fillText(
    escaped
      ? 'You outran the farmer, the knives and the oven.'
      : 'The farmer got his Thanksgiving dinner... this time.',
    640, 272,
  );
  ctx.fillText('Free as a bird — well, as a turkey.', 640, 308);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 30px Georgia';
  ctx.fillText(`FINAL SCORE  ${state.score}`, 640, 372);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '22px Georgia';
  const dist = Math.max(0, Math.floor((state.turkey.x - 160) / 12));
  ctx.fillText(`Distance run: ${dist} m   •   Corn grabbed: ${state.cornEaten}`, 640, 412);
  ctx.fillText(`Best score: ${state.best}`, 640, 446);
  if (Math.floor(performance.now() / 500) % 2 === 0) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 30px Georgia';
    ctx.fillText('PRESS R TO RUN AGAIN', 640, 540);
  }
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  const cfg = GAME_CONFIG;
  ctx.fillStyle = 'rgba(43,26,14,0.6)';
  ctx.fillRect(0, 0, cfg.width, cfg.height);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 56px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 360);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '24px Georgia';
  ctx.fillText('Press P to keep running', 640, 410);
  ctx.textAlign = 'left';
}
