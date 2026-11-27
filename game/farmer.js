// farmer.js — the pursuer. A small state machine:
// patrol → suspicious → chase → search → corner.
// The farmer is slower than a sprinting turkey but faster than a walking one,
// so hiding and sprinting are the only ways to shake him.
import { GAME_CONFIG, clamp } from './config.js';

export const FARMER_STATE = {
  PATROL: 'patrol',
  SUSPICIOUS: 'suspicious',
  CHASE: 'chase',
  SEARCH: 'search',
  CORNER: 'corner',
};

export function createFarmer() {
  return {
    x: -40,
    y: GAME_CONFIG.groundY - 58,
    w: 66,
    h: 96,
    speed: 3.1,
    state: FARMER_STATE.PATROL,
    stateTimer: 0,
    patrolDir: 1,
    walkCycle: 0,
    shoutTimer: 0,
    suspicion: 0,
    searchX: 0,
  };
}

export function resetFarmer(farmer) {
  Object.assign(farmer, createFarmer());
}

// How far the farmer can see: shorter when the turkey hides, longer in the open.
export function farmerSeesTurkey(farmer, turkey, stage) {
  if (turkey.hidden) return false;
  const dx = turkey.x - farmer.x;
  const dy = Math.abs(turkey.y - farmer.y);
  const range = stage === 1 ? 420 : 520;
  return dx > -80 && dx < range && dy < 130;
}

export function updateFarmer(farmer, turkey, stage, dt, onSpotted) {
  const cfg = GAME_CONFIG;
  farmer.stateTimer += dt;
  if (farmer.shoutTimer > 0) farmer.shoutTimer -= dt;
  const sees = farmerSeesTurkey(farmer, turkey, stage);
  const gap = turkey.x - farmer.x;

  switch (farmer.state) {
    case FARMER_STATE.PATROL: {
      farmer.speed = 1.6;
      farmer.x += farmer.patrolDir * farmer.speed * dt;
      if (farmer.x > 500) farmer.patrolDir = -1;
      if (farmer.x < -120) farmer.patrolDir = 1;
      if (sees) {
        farmer.suspicion += dt * 2.2;
        if (farmer.suspicion > 0.8) {
          farmer.state = FARMER_STATE.SUSPICIOUS;
          farmer.stateTimer = 0;
          farmer.shoutTimer = 50;
          if (onSpotted) onSpotted();
        }
      } else {
        farmer.suspicion = Math.max(0, farmer.suspicion - dt);
      }
      break;
    }
    case FARMER_STATE.SUSPICIOUS: {
      // He stops, squints, then gives chase.
      farmer.speed = 0;
      if (farmer.stateTimer > 45) {
        farmer.state = FARMER_STATE.CHASE;
        farmer.stateTimer = 0;
      }
      if (!sees && farmer.stateTimer > 20) {
        farmer.state = FARMER_STATE.PATROL;
        farmer.suspicion = 0;
      }
      break;
    }
    case FARMER_STATE.CHASE: {
      farmer.speed = stage === 2 ? 5.0 : 4.4;
      farmer.x += Math.sign(gap) * farmer.speed * dt;
      if (gap < 0) farmer.x -= farmer.speed * dt * 0.2;
      if (!sees) {
        // Lost sight: go search where the turkey was last seen.
        farmer.searchX = turkey.x;
        farmer.state = FARMER_STATE.SEARCH;
        farmer.stateTimer = 0;
      }
      if (Math.abs(gap) < 70) {
        farmer.state = FARMER_STATE.CORNER;
        farmer.stateTimer = 0;
        farmer.shoutTimer = 60;
      }
      break;
    }
    case FARMER_STATE.SEARCH: {
      farmer.speed = 2.6;
      const dir = Math.sign(farmer.searchX - farmer.x) || 1;
      farmer.x += dir * farmer.speed * dt;
      if (sees) {
        farmer.state = FARMER_STATE.CHASE;
        farmer.stateTimer = 0;
        if (onSpotted) onSpotted();
      } else if (farmer.stateTimer > 240 || Math.abs(farmer.searchX - farmer.x) < 30) {
        farmer.state = FARMER_STATE.PATROL;
        farmer.stateTimer = 0;
        farmer.suspicion = 0;
      }
      break;
    }
    case FARMER_STATE.CORNER: {
      // He has the turkey cornered: one grab and the run is over.
      farmer.speed = 0;
      farmer.x += Math.sign(gap) * 1.2 * dt;
      if (Math.abs(gap) > 130) {
        farmer.state = FARMER_STATE.CHASE;
        farmer.stateTimer = 0;
      }
      break;
    }
    default:
      break;
  }
  farmer.x = clamp(farmer.x, -160, turkey.x + 400);
  farmer.y = cfg.groundY - 58;
  farmer.walkCycle += Math.abs(farmer.speed) * 0.08 * dt;
}

// Draw the farmer: straw hat, red shirt, blue overalls, big boots, angry
// eyebrows when chasing. Screen position (sx, sy is his feet).
export function drawFarmer(ctx, farmer, screenX, screenY, time) {
  const chasing = farmer.state === FARMER_STATE.CHASE || farmer.state === FARMER_STATE.CORNER;
  const legSwing = Math.sin(farmer.walkCycle * 6) * (chasing ? 14 : 8);
  ctx.save();
  ctx.translate(screenX, screenY);
  // Boots.
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath(); ctx.ellipse(-14 + legSwing, -6, 14, 8, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14 - legSwing, -6, 14, 8, 0, 0, 6.29); ctx.fill();
  // Overalls.
  ctx.fillStyle = '#2e4d7a';
  ctx.fillRect(-20, -58, 40, 52);
  ctx.fillStyle = '#3f6fb5';
  ctx.fillRect(-20, -58, 40, 12);
  // Shirt sleeves.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-30, -92, 14, 38);
  ctx.fillRect(16, -92, 14, 38);
  // Arms reaching forward when chasing.
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(22, -84); ctx.lineTo(48, chasing ? -70 : -58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-22, -84); ctx.lineTo(-44, -58); ctx.stroke();
  // Head.
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath(); ctx.arc(0, -104, 20, 0, 6.29); ctx.fill();
  // Moustache.
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(-12, -96, 24, 6);
  // Angry eyebrows.
  ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-12, -114); ctx.lineTo(-2, chasing ? -108 : -112); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -114); ctx.lineTo(2, chasing ? -108 : -112); ctx.stroke();
  // Eyes.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(-8, -106, 2.6, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -106, 2.6, 0, 6.29); ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(0, -120, 34, 8, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#d9b84a';
  ctx.beginPath(); ctx.ellipse(0, -128, 18, 12, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7a3b12';
  ctx.fillRect(-18, -126, 36, 5);
  ctx.restore();

  // Shout bubble when he spots the turkey or corners it.
  if (farmer.shoutTimer > 0) {
    const text = farmer.state === FARMER_STATE.CORNER ? 'GOTCHA!' : 'HEY! MY DINNER!';
    ctx.fillStyle = '#fffdf5';
    ctx.strokeStyle = '#7a3b12'; ctx.lineWidth = 3;
    const w = ctx.measureText(text).width + 30;
    ctx.beginPath(); ctx.ellipse(screenX + 10, screenY - 168, w / 2 + 12, 24, 0, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a33327';
    ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(text, screenX + 10, screenY - 161);
    ctx.textAlign = 'left';
  }
  // Suspicion "?" while he is squinting.
  if (farmer.state === FARMER_STATE.SUSPICIOUS) {
    ctx.fillStyle = '#a33327';
    ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('?', screenX, screenY - 150);
    ctx.textAlign = 'left';
  }
}
