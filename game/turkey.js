// turkey.js — the player: a plucky turkey with running, jumping, sprinting
// and hiding. Position is in world coordinates; the camera follows.
import { GAME_CONFIG, clamp } from './config.js';

export function createTurkey() {
  return {
    x: 160,
    y: GAME_CONFIG.groundY - 52,
    w: 62,
    h: 84,
    vx: 0,
    vy: 0,
    onGround: true,
    facing: 1,
    stamina: GAME_CONFIG.staminaMax,
    hidden: false,
    hiddenBale: null,
    invincible: 0,
    runCycle: 0,
    gobbleTimer: 0,
  };
}

export function resetTurkey(turkey) {
  const fresh = createTurkey();
  Object.assign(turkey, fresh);
}

// Move the turkey from input. Returns true when a jump happened.
export function updateTurkey(turkey, input, dt) {
  const cfg = GAME_CONFIG;
  const sprinting = input.sprint && turkey.stamina > 1 && input.right;
  const speed = sprinting ? cfg.turkeySprint : cfg.turkeySpeed;
  if (sprinting) turkey.stamina = Math.max(0, turkey.stamina - cfg.staminaDrain);
  else turkey.stamina = Math.min(cfg.staminaMax, turkey.stamina + cfg.staminaRegen);

  turkey.vx = 0;
  if (input.left) { turkey.vx = -speed; turkey.facing = -1; }
  if (input.right) { turkey.vx = speed; turkey.facing = 1; }
  // The turkey always waddles forward a little: escape means moving right.
  if (!input.left && !input.right) turkey.vx = speed * 0.45;

  let jumped = false;
  if (input.jump && turkey.onGround && !turkey.hidden) {
    turkey.vy = cfg.turkeyJump;
    turkey.onGround = false;
    jumped = true;
  }
  turkey.vy += cfg.gravity;
  turkey.x += turkey.vx * dt;
  turkey.y += turkey.vy * dt;
  if (turkey.y >= cfg.groundY - 52) {
    turkey.y = cfg.groundY - 52;
    turkey.vy = 0;
    turkey.onGround = true;
  }
  turkey.x = Math.max(40, turkey.x);
  if (turkey.invincible > 0) turkey.invincible -= dt;
  if (turkey.gobbleTimer > 0) turkey.gobbleTimer -= dt;
  turkey.runCycle += Math.abs(turkey.vx) * 0.09 * dt;
  return jumped;
}

// Is the turkey close enough to a bale to hide in it?
export function nearestBale(turkey, world, stage) {
  let best = null;
  let bestD = 130;
  for (const bale of world.bales) {
    if (bale.stage !== stage) continue;
    const d = Math.abs(bale.x - turkey.x);
    if (d < bestD) { bestD = d; best = bale; }
  }
  return best;
}

export function hideTurkey(turkey, bale) {
  turkey.hidden = true;
  turkey.hiddenBale = bale;
  turkey.x = bale.x;
  turkey.y = GAME_CONFIG.groundY - 52;
  turkey.vx = 0;
}

export function unhideTurkey(turkey) {
  turkey.hidden = false;
  turkey.hiddenBale = null;
}

// Draw the turkey at screen position (sx, sy is its feet). Big, readable,
// comic: brown body, fanned tail, red wattle, tiny wings mid-flap.
export function drawTurkey(ctx, turkey, screenX, screenY, time) {
  const flap = Math.sin(turkey.runCycle * 6) * (turkey.onGround ? 0.5 : 0.15);
  const blink = turkey.invincible > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(screenX, screenY);
  ctx.scale(turkey.facing, 1);
  if (blink) ctx.globalAlpha = 0.35;
  if (turkey.hidden) ctx.globalAlpha = 0.0; // hidden behind the bale
  // Tail fan.
  ctx.fillStyle = '#6b4423';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32 - 0.1);
    ctx.beginPath(); ctx.ellipse(-26, -58, 10, 30, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#a8642a';
    ctx.beginPath(); ctx.ellipse(-26, -72, 6, 14, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.ellipse(0, -34, 30, 34, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath(); ctx.ellipse(4, -28, 20, 22, 0, 0, 6.29); ctx.fill();
  // Wing, flapping while running.
  ctx.fillStyle = '#5d3a1e';
  ctx.save();
  ctx.translate(-4, -38); ctx.rotate(-0.5 - flap);
  ctx.beginPath(); ctx.ellipse(-12, 0, 18, 9, 0, 0, 6.29); ctx.fill();
  ctx.restore();
  // Neck and head.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.ellipse(22, -62, 9, 18, 0.25, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f3e2c7';
  ctx.beginPath(); ctx.arc(28, -80, 13, 0, 6.29); ctx.fill();
  // Beak.
  ctx.fillStyle = '#e8912d';
  ctx.beginPath(); ctx.moveTo(38, -82); ctx.lineTo(52, -77); ctx.lineTo(38, -72); ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath(); ctx.ellipse(38, -68, 5, 9, 0.2, 0, 6.29); ctx.fill();
  // Eye.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(31, -84, 3.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(32, -85, 1.2, 0, 6.29); ctx.fill();
  // Snood.
  ctx.fillStyle = '#d43d2a';
  ctx.fillRect(34, -92, 4, 10);
  // Legs, scissoring while running.
  ctx.strokeStyle = '#e8912d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const legSwing = Math.sin(turkey.runCycle * 6) * 10;
  ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-8 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(8 - legSwing, 0); ctx.stroke();
  ctx.restore();
  // Gobble speech bubble.
  if (turkey.gobbleTimer > 0) {
    ctx.fillStyle = '#fffdf5';
    ctx.strokeStyle = '#7a3b12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(screenX + 70, screenY - 120, 52, 24, 0, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a3b12';
    ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('GOBBLE!', screenX + 70, screenY - 113);
    ctx.textAlign = 'left';
  }
}
