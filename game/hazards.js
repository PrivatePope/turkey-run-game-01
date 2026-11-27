// hazards.js — the carving knives (falling from the sky, then thrown in the
// kitchen) and the oven hot zones. A hit costs a life and a knockback.
import { GAME_CONFIG, makeRng } from './config.js';

export function createHazards(seed) {
  const rng = makeRng(seed + 7);
  return {
    knives: [],
    spawnTimer: 90,
    rng,
    // How often knives fall, by stage: the kitchen throws them twice as fast.
    spawnInterval(stage) { return stage === 0 ? 150 : stage === 1 ? 115 : 70; },
  };
}

export function resetHazards(hazards) {
  hazards.knives = [];
  hazards.spawnTimer = 90;
}

export function updateHazards(hazards, turkey, stage, dt, onHit) {
  hazards.spawnTimer -= dt;
  if (hazards.spawnTimer <= 0) {
    hazards.spawnTimer = hazards.spawnInterval(stage);
    const thrown = stage === 2 && hazards.rng() < 0.45;
    hazards.knives.push({
      x: turkey.x + 120 + hazards.rng() * 320,
      y: thrown ? GAME_CONFIG.groundY - 200 : -40,
      vy: thrown ? 2.2 : 5.2 + stage * 0.8,
      vx: thrown ? -(3.4 + hazards.rng() * 1.6) : 0,
      spin: hazards.rng() * 6.28,
      spinSpeed: 0.12 + hazards.rng() * 0.1,
      thrown,
    });
  }
  for (let i = hazards.knives.length - 1; i >= 0; i--) {
    const k = hazards.knives[i];
    k.y += k.vy * dt;
    k.x += k.vx * dt;
    k.spin += k.spinSpeed * dt;
    if (k.y > GAME_CONFIG.groundY + 30 || k.x < turkey.x - 600) {
      hazards.knives.splice(i, 1);
      continue;
    }
    if (turkey.invincible <= 0 && !turkey.hidden) {
      const dx = k.x - turkey.x;
      const dy = k.y - (turkey.y - 30);
      if (Math.abs(dx) < 34 && Math.abs(dy) < 48) {
        hazards.knives.splice(i, 1);
        if (onHit) onHit('knife');
      }
    }
  }
  // Oven hot zones: standing in front of a lit oven burns.
  return null;
}

// Is the turkey standing in an oven's hot zone?
export function turkeyInOven(turkey, world, stage) {
  if (stage !== 2) return false;
  for (const oven of world.ovens) {
    if (turkey.x > oven.x - 40 && turkey.x < oven.x + oven.w + 40 && turkey.onGround) return true;
  }
  return false;
}

// Draw a carving knife: silver blade, dark handle, spinning as it falls.
export function drawKnife(ctx, knife, cameraX) {
  const sx = knife.x - cameraX;
  ctx.save();
  ctx.translate(sx, knife.y);
  ctx.rotate(knife.spin);
  ctx.fillStyle = '#d7dde3';
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(10, -10); ctx.lineTo(6, 8); ctx.lineTo(-6, 8); ctx.lineTo(-10, -10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#9aa4ad'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 6); ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-7, 8, 14, 22);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-7, 6, 14, 4);
  ctx.restore();
}

export function drawHazards(ctx, hazards, cameraX) {
  for (const k of hazards.knives) drawKnife(ctx, k, cameraX);
}
