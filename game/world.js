// world.js — the scrolling farm, barn and kitchen: ground, fences, hay bales,
// corn pickups and oven hot zones. Pure layout + drawing data, no actors.
import { GAME_CONFIG, makeRng, clamp } from './config.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  const bales = [];
  const corns = [];
  const ovens = [];
  const fences = [];
  // Lay out one long level per stage, in world-x coordinates.
  for (let stage = 0; stage < 3; stage++) {
    const base = stage * 4200;
    const baleCount = stage === 2 ? 1 : 4;
    for (let i = 0; i < baleCount; i++) {
      bales.push({ x: base + 700 + i * 900 + rng() * 200, y: GAME_CONFIG.groundY, w: 110, h: 74, stage });
    }
    for (let i = 0; i < 14; i++) {
      corns.push({
        x: base + 350 + i * 290 + rng() * 120,
        y: GAME_CONFIG.groundY - 60 - rng() * 120,
        taken: false, stage, bob: rng() * 6.28,
      });
    }
    for (let i = 0; i < 6; i++) fences.push({ x: base + 200 + i * 700, stage });
    if (stage === 2) {
      for (let i = 0; i < 3; i++) {
        ovens.push({ x: base + 900 + i * 1200, w: 260, stage });
      }
    }
  }
  return {
    bales, corns, ovens, fences,
    cameraX: 0,
    // World x where the current stage ends.
    stageEnd(stage) { return (stage + 1) * 4200; },
    // Which stage a world-x belongs to.
    stageAt(x) { return clamp(Math.floor(x / 4200), 0, 2); },
    resetCorn() { for (const c of corns) c.taken = false; },
  };
}

// Draw the background for the stage behind the turkey: sky, sun, hills,
// barn or kitchen walls, fences and the ground strip.
export function drawWorldBackground(ctx, stage, cameraX, time) {
  const cfg = GAME_CONFIG;
  const W = cfg.width;
  const H = cfg.height;
  const pal = cfg.palette;
  const top = stage === 0 ? pal.skyTop : stage === 1 ? pal.barnSkyTop : pal.kitchenSkyTop;
  const bottom = stage === 0 ? pal.skyBottom : stage === 1 ? pal.barnSkyBottom : pal.kitchenSkyBottom;
  const sky = ctx.createLinearGradient(0, 0, 0, cfg.groundY);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, cfg.groundY);

  if (stage === 0) {
    // Low autumn sun and drifting leaves.
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(1080, 110, 52, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(1052, 96, 20, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#d98a2b';
    for (let i = 0; i < 8; i++) {
      const lx = ((i * 173 + time * 12) % (W + 60)) - 30;
      const ly = 90 + ((i * 67) % 220) + Math.sin(time * 0.7 + i) * 14;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(i + time * 0.3);
      ctx.fillRect(-7, -3, 14, 6); ctx.restore();
    }
    // Rolling hills and a red barn in the distance.
    ctx.fillStyle = '#c97b2e';
    ctx.beginPath(); ctx.moveTo(0, 470); ctx.quadraticCurveTo(320, 380, 640, 470); ctx.quadraticCurveTo(960, 540, 1280, 450); ctx.lineTo(1280, 620); ctx.lineTo(0, 620); ctx.fill();
    ctx.fillStyle = '#a33327';
    ctx.fillRect(880 - (cameraX * 0.3 % 1400), 330, 190, 150);
    ctx.fillStyle = '#7c241b';
    ctx.beginPath(); ctx.moveTo(870 - (cameraX * 0.3 % 1400), 330); ctx.lineTo(975 - (cameraX * 0.3 % 1400), 260); ctx.lineTo(1080 - (cameraX * 0.3 % 1400), 330); ctx.fill();
    ctx.fillStyle = '#f3e2c7';
    ctx.fillRect(950 - (cameraX * 0.3 % 1400), 400, 50, 80);
  } else if (stage === 1) {
    // Inside the barn: wooden beams, hanging lanterns, hay on the floor.
    ctx.fillStyle = '#5d3a1e';
    for (let x = -((cameraX * 0.5) % 160); x < W; x += 160) ctx.fillRect(x, 0, 26, cfg.groundY);
    ctx.fillStyle = '#3d2412';
    ctx.fillRect(0, 120, W, 18); ctx.fillRect(0, 300, W, 18);
    for (let i = 0; i < 3; i++) {
      const lx = 200 + i * 440 - ((cameraX * 0.5) % 440);
      ctx.strokeStyle = '#2e1a0c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 90); ctx.stroke();
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath(); ctx.arc(lx, 110, 26, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(255,217,74,0.18)';
      ctx.beginPath(); ctx.arc(lx, 110, 70, 0, 6.29); ctx.fill();
    }
  } else {
    // The kitchen: tiled wall, hanging pots, a window with night outside.
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(0, 0, W, 300);
    ctx.strokeStyle = '#c9b89a'; ctx.lineWidth = 2;
    for (let y = 0; y < 300; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let x = 0; x < W; x += 70) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 300); ctx.stroke(); }
    ctx.fillStyle = '#1d2f4a';
    ctx.fillRect(90, 60, 200, 160);
    ctx.fillStyle = '#f7e8c9';
    ctx.fillRect(104, 74, 172, 132);
    ctx.fillStyle = '#2c4a6b';
    ctx.beginPath(); ctx.arc(180, 130, 34, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(140, 100, 4, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(240, 160, 4, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(230, 95, 3, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#8a8f96';
    for (let i = 0; i < 4; i++) {
      const px = 480 + i * 150;
      ctx.beginPath(); ctx.arc(px, 90, 34, 0, 3.15); ctx.fill();
      ctx.fillRect(px - 4, 56, 8, 10);
    }
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(0, 300, W, 40);
  }

  // Ground strip.
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, cfg.groundY, W, H - cfg.groundY);
  ctx.fillStyle = pal.groundDark;
  ctx.fillRect(0, cfg.groundY, W, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let x = -((cameraX) % 90); x < W; x += 90) {
    ctx.beginPath(); ctx.ellipse(x, cfg.groundY + 70, 26, 7, 0, 0, 6.29); ctx.fill();
  }
}

// Draw fences, hay bales, corn and oven zones in world space.
export function drawWorldObjects(ctx, world, stage, cameraX, time) {
  const cfg = GAME_CONFIG;
  ctx.save();
  ctx.translate(-cameraX, 0);
  for (const f of world.fences) {
    if (f.stage !== stage) continue;
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(f.x, cfg.groundY - 64, 10, 64);
    ctx.fillRect(f.x + 120, cfg.groundY - 64, 10, 64);
    ctx.fillRect(f.x - 20, cfg.groundY - 58, 170, 10);
    ctx.fillRect(f.x - 20, cfg.groundY - 30, 170, 10);
  }
  for (const bale of world.bales) {
    if (bale.stage !== stage) continue;
    ctx.fillStyle = '#c9932e';
    ctx.beginPath(); ctx.ellipse(bale.x, bale.y - 36, 58, 38, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = cfg.palette.hay;
    ctx.beginPath(); ctx.ellipse(bale.x, bale.y - 40, 52, 32, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#a67c1e'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.ellipse(bale.x, bale.y - 40, 52 - Math.abs(i) * 8, 32 - Math.abs(i) * 6, 0, 0, 6.29); ctx.stroke();
    }
  }
  for (const corn of world.corns) {
    if (corn.stage !== stage || corn.taken) continue;
    const bobY = corn.y + Math.sin(time * 3 + corn.bob) * 6;
    ctx.fillStyle = '#2f7a2f';
    ctx.beginPath(); ctx.moveTo(corn.x, bobY + 14); ctx.lineTo(corn.x - 16, bobY + 34); ctx.lineTo(corn.x + 16, bobY + 34); ctx.fill();
    ctx.fillStyle = cfg.palette.corn;
    ctx.beginPath(); ctx.ellipse(corn.x, bobY, 13, 20, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e8a91c';
    for (let i = -1; i <= 1; i++) { ctx.fillRect(corn.x + i * 7 - 1, bobY - 14, 2, 28); }
  }
  for (const oven of world.ovens) {
    if (oven.stage !== stage) continue;
    // Oven body + glowing mouth + hot floor zone.
    ctx.fillStyle = '#3a3f46';
    ctx.fillRect(oven.x, cfg.groundY - 150, oven.w, 150);
    ctx.fillStyle = '#20242a';
    ctx.fillRect(oven.x + 20, cfg.groundY - 130, oven.w - 40, 90);
    const flick = 0.7 + Math.sin(time * 9 + oven.x) * 0.3;
    ctx.fillStyle = `rgba(255,${Math.floor(90 + 90 * flick)},31,${0.75 + 0.25 * flick})`;
    ctx.beginPath(); ctx.ellipse(oven.x + oven.w / 2, cfg.groundY - 88, 70, 34, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ff5a1f';
    ctx.font = 'bold 22px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('HOT!', oven.x + oven.w / 2, cfg.groundY - 160);
    ctx.textAlign = 'left';
    // Scorch marks on the floor in front of the oven.
    ctx.fillStyle = 'rgba(255,90,31,0.25)';
    ctx.fillRect(oven.x - 40, cfg.groundY, oven.w + 80, 100);
  }
  ctx.restore();
}
