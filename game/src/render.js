import { CONTROLS, MOVES, VIEW } from './config.js';

export const TITLE_BUTTONS = [
  { id: 'cpu', label: 'VS CPU', x: 430, y: 512, w: 190, h: 54 },
  { id: '2p', label: '2 PLAYERS', x: 660, y: 512, w: 190, h: 54 },
];
export const REMATCH_BUTTON = { id: 'rematch', label: 'REMATCH', x: 470, y: 548, w: 160, h: 48 };
export const MENU_BUTTON = { id: 'menu', label: 'MENU', x: 650, y: 548, w: 160, h: 48 };
export const PAUSE_BUTTON = { id: 'pause', label: 'II', x: 1218, y: 742, w: 42, h: 36 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function outlinedText(ctx, value, x, y, size, fill, stroke = '#12071f') {
  ctx.font = `900 ${size}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(4, size / 9);
  ctx.strokeStyle = stroke;
  ctx.strokeText(value, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(value, x, y);
}

function drawButton(ctx, button, fill = '#ffb347') {
  rr(ctx, button.x, button.y, button.w, button.h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fff3c4';
  ctx.stroke();
  text(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + 1, 22, '#24102f');
}

export function drawStage(ctx, state) {
  const cam = state.fighters.length ? ((state.fighters[0].x + state.fighters[1].x) / 2 - 640) * 0.035 : 0;
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#171036');
  sky.addColorStop(0.48, '#4b2064');
  sky.addColorStop(0.72, '#b84a5b');
  sky.addColorStop(1, '#2a1530');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(1040 - cam * 0.4, 118, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.18)';
  ctx.beginPath(); ctx.arc(1040 - cam * 0.4, 118, 86, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + 41) % 1280;
    const y = 28 + ((i * 67) % 190);
    ctx.fillRect(x - cam * 0.2, y, i % 5 === 0 ? 3 : 2, 2);
  }

  ctx.fillStyle = '#2a1a4d';
  ctx.beginPath();
  ctx.moveTo(-80 - cam, 520);
  for (let x = -80; x <= 1360; x += 120) ctx.lineTo(x - cam, 430 + ((x * 37) % 90));
  ctx.lineTo(1360 - cam, 665); ctx.lineTo(-80 - cam, 665); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#1b1034';
  for (const bx of [110, 360, 850, 1120]) {
    const x = bx - cam * 1.6;
    ctx.fillRect(x, 438, 88, 150);
    ctx.beginPath(); ctx.moveTo(x - 18, 442); ctx.lineTo(x + 44, 392); ctx.lineTo(x + 106, 442); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffcf6e'; ctx.fillRect(x + 36, 486, 16, 24); ctx.fillStyle = '#1b1034';
  }

  ctx.fillStyle = '#24143d';
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = '#3b235e';
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 10);
  ctx.strokeStyle = 'rgba(255,211,106,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 716, 360, 46, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,231,255,0.35)';
  ctx.beginPath(); ctx.ellipse(640, 716, 250, 30, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  for (let x = 40; x < 1280; x += 80) { ctx.beginPath(); ctx.moveTo(x, 675); ctx.lineTo(x - 28, 800); ctx.stroke(); }

  for (const lx of [96, 1184]) {
    ctx.strokeStyle = '#12071f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(lx, 665); ctx.lineTo(lx, 520); ctx.stroke();
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(lx, 505, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,179,71,0.22)'; ctx.beginPath(); ctx.arc(lx, 505, 38, 0, Math.PI * 2); ctx.fill();
  }
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

export function drawFighter(ctx, f, time) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(f.x, VIEW.groundY + 12, 58, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  const d = f.def;
  const crouch = f.crouching && f.grounded;
  const bob = f.state === 'idle' ? Math.sin(time * 0.12 + f.index) * 3 : 0;
  const hitLean = f.state === 'hit' ? -12 : 0;
  const hipY = crouch ? -58 : -82 + bob;
  const shoulderY = crouch ? -104 : -132 + bob;
  const headY = shoulderY - 28;
  const walk = f.state === 'walk' ? Math.sin(f.walkPhase) * 18 : 0;
  const flash = f.flash > 0;

  if (f.state === 'ko') {
    ctx.rotate(-0.22);
    limb(ctx, -44, -18, 58, -12, 17, d.dark);
    limb(ctx, -10, -28, 44, -34, 15, d.body);
    ctx.fillStyle = d.skin; ctx.beginPath(); ctx.arc(70, -30, 17, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  // Legs and boots.
  if (f.attack && f.attack.kind === 'sweep') {
    limb(ctx, 0, hipY, 92, -16, 16, d.dark);
    limb(ctx, 0, hipY, -24, -4, 16, d.dark);
  } else if (!f.grounded) {
    limb(ctx, 0, hipY, 34, -34, 16, d.dark);
    limb(ctx, 0, hipY, -30, -22, 16, d.dark);
  } else {
    limb(ctx, 0, hipY, 24 + walk, -4, 16, d.dark);
    limb(ctx, 0, hipY, -24 - walk, -4, 16, d.dark);
  }
  ctx.fillStyle = '#17101f';
  ctx.fillRect(14 + walk, -10, 28, 9);
  ctx.fillRect(-42 - walk, -10, 28, 9);

  // Torso, sash and armor.
  ctx.fillStyle = flash ? '#ffffff' : d.body;
  ctx.beginPath();
  ctx.moveTo(-24 + hitLean, shoulderY);
  ctx.lineTo(26 + hitLean, shoulderY + 4);
  ctx.lineTo(19, hipY + 8);
  ctx.lineTo(-20, hipY + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = d.dark;
  ctx.fillRect(-24 + hitLean, hipY - 4, 48, 12);
  ctx.fillStyle = d.accent;
  ctx.beginPath(); ctx.arc(4 + hitLean, shoulderY + 28, 9, 0, Math.PI * 2); ctx.fill();
  if (f.index === 1) {
    ctx.fillStyle = d.accent;
    ctx.fillRect(-34 + hitLean, shoulderY - 4, 22, 18);
    ctx.fillRect(16 + hitLean, shoulderY - 4, 22, 18);
  } else {
    ctx.strokeStyle = d.accent; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-22 + hitLean, shoulderY + 42); ctx.lineTo(28 + hitLean, shoulderY + 20); ctx.stroke();
  }

  // Arms by pose.
  const shoulder = { x: 8 + hitLean, y: shoulderY + 12 };
  let frontHand = { x: 42, y: shoulderY + 34 };
  let backHand = { x: -28, y: shoulderY + 38 };
  if (f.state === 'block') { frontHand = { x: 34, y: shoulderY + 24 }; backHand = { x: 28, y: shoulderY + 48 }; }
  if (f.state === 'hit') { frontHand = { x: 8, y: shoulderY + 58 }; backHand = { x: -42, y: shoulderY + 24 }; }
  if (f.attack) {
    const move = MOVES[f.attack.kind];
    const p = Math.min(1, f.attack.frame / Math.max(1, move.startup + move.active));
    if (f.attack.kind === 'jab') frontHand = { x: 38 + p * 72, y: shoulderY + 26 };
    if (f.attack.kind === 'heavy') frontHand = { x: 30 + p * 92, y: shoulderY - 18 + p * 52 };
    if (f.attack.kind === 'special') { frontHand = { x: 52, y: shoulderY + 30 }; backHand = { x: 42, y: shoulderY + 48 }; }
    if (f.attack.kind === 'sweep') frontHand = { x: 20, y: shoulderY + 54 };
  }
  limb(ctx, shoulder.x, shoulder.y, backHand.x, backHand.y, 13, d.dark);
  limb(ctx, shoulder.x, shoulder.y, frontHand.x, frontHand.y, 14, d.body);
  ctx.fillStyle = d.skin;
  ctx.beginPath(); ctx.arc(frontHand.x, frontHand.y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(backHand.x, backHand.y, 9, 0, Math.PI * 2); ctx.fill();

  if (f.attack && f.attack.frame >= MOVES[f.attack.kind].startup && f.attack.frame < MOVES[f.attack.kind].startup + MOVES[f.attack.kind].active) {
    ctx.strokeStyle = d.accent;
    ctx.lineWidth = f.attack.kind === 'heavy' ? 12 : 8;
    ctx.beginPath();
    if (f.attack.kind === 'sweep') ctx.arc(48, -24, 72, -0.4, 0.75);
    else ctx.arc(58, shoulderY + 28, f.attack.kind === 'heavy' ? 92 : 66, -0.75, 0.55);
    ctx.stroke();
  }
  if (f.state === 'block') {
    ctx.strokeStyle = 'rgba(155,231,255,0.9)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(34, shoulderY + 34, 46, -1.1, 1.1); ctx.stroke();
  }

  // Head and silhouette details.
  ctx.fillStyle = d.skin;
  ctx.beginPath(); ctx.arc(10 + hitLean, headY, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = d.hair;
  if (f.index === 0) {
    ctx.beginPath(); ctx.arc(4 + hitLean, headY - 7, 18, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = d.hair; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-8 + hitLean, headY - 8); ctx.quadraticCurveTo(-34, headY + 12, -22, headY + 38); ctx.stroke();
    ctx.fillStyle = d.accent; ctx.fillRect(-6 + hitLean, headY - 18, 30, 6);
  } else {
    ctx.fillRect(-9 + hitLean, headY - 20, 38, 12);
    ctx.fillStyle = d.accent; ctx.fillRect(2 + hitLean, headY - 26, 8, 10);
  }
  ctx.fillStyle = '#1b1024';
  ctx.fillRect(20 + hitLean, headY - 2, 4, 4);
  ctx.restore();
}

function drawBar(ctx, x, y, w, h, value, max, color, mirror = false) {
  rr(ctx, x, y, w, h, 7); ctx.fillStyle = 'rgba(8,4,18,0.82)'; ctx.fill();
  const fillW = Math.max(0, Math.min(w - 6, (w - 6) * (value / max)));
  rr(ctx, mirror ? x + w - 3 - fillW : x + 3, y + 3, fillW, h - 6, 5);
  ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 7); ctx.stroke();
}

export function drawHud(ctx, state) {
  const [a, b] = state.fighters;
  text(ctx, a.name, 42, 34, 24, '#ffffff', 'left');
  text(ctx, b.name, 1238, 34, 24, '#ffffff', 'right');
  drawBar(ctx, 40, 52, 500, 26, a.hp, a.maxHp, a.hp > 30 ? '#53e08a' : '#ff5964');
  drawBar(ctx, 740, 52, 500, 26, b.hp, b.maxHp, b.hp > 30 ? '#53e08a' : '#ff5964', true);
  drawBar(ctx, 40, 86, 330, 15, a.energy, 100, '#ffd166');
  drawBar(ctx, 910, 86, 330, 15, b.energy, 100, '#ffd166', true);
  text(ctx, 'ENERGY', 42, 112, 13, '#ffe9a8', 'left', 700);
  text(ctx, 'ENERGY', 1238, 112, 13, '#ffe9a8', 'right', 700);

  rr(ctx, 596, 24, 88, 62, 12); ctx.fillStyle = 'rgba(10,5,22,0.88)'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, String(Math.max(0, Math.ceil(state.timer))), 640, 56, 38, '#ffffff');
  text(ctx, `ROUND ${state.round}`, 640, 104, 16, '#ffe9a8');
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < state.wins[0] ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(552 + i * 24, 104, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < state.wins[1] ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(704 + i * 24, 104, 8, 0, Math.PI * 2); ctx.fill();
  }
  drawButton(ctx, PAUSE_BUTTON, 'rgba(255,179,71,0.92)');
  if (state.combo.count >= 2) {
    const x = state.combo.owner === 0 ? 1120 : 160;
    outlinedText(ctx, `${state.combo.count} HIT`, x, 188, 42, '#ffd166');
    text(ctx, 'COMBO', x, 224, 20, '#ffffff');
  }
  text(ctx, state.mode === 'cpu' ? 'P1: WASD + F/G/H    CPU: Rook    P pause    R restart' : 'P1: WASD + F/G/H    P2: Arrows + , . /    P pause    R restart', 640, 772, 17, 'rgba(255,255,255,0.78)');
}

export function drawEffects(ctx, state) {
  for (const p of state.projectiles) {
    const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 30);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, state.fighters[p.owner].def.accent);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(p.x, p.y, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill();
  }
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / 36);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.min(1, f.life / 30);
    outlinedText(ctx, f.text, f.x, f.y, f.text === 'BLOCK' ? 24 : 30, f.color);
  }
  ctx.globalAlpha = 1;
}

export function drawTitle(ctx, state) {
  drawStage(ctx, state);
  state.fighters.forEach((f) => drawFighter(ctx, f, state.time));
  ctx.fillStyle = 'rgba(9,4,20,0.42)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  outlinedText(ctx, 'EMBERCLASH', 640, 118, 86, '#ffd166');
  outlinedText(ctx, 'TWIN SIGILS', 640, 190, 44, '#9be7ff');
  text(ctx, 'A two-player arena duel: read the range, spend energy, win two rounds.', 640, 244, 22, '#ffffff');
  TITLE_BUTTONS.forEach((b) => drawButton(ctx, b));
  text(ctx, 'Press 1 for CPU · Press 2 for local two players', 640, 594, 19, '#ffe9a8');
  CONTROLS.forEach((c, i) => {
    const x = i === 0 ? 150 : 730;
    rr(ctx, x, 620, 400, 132, 16); ctx.fillStyle = 'rgba(10,5,22,0.78)'; ctx.fill();
    ctx.strokeStyle = i === 0 ? '#ff8a75' : '#78e7ff'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, c.player, x + 200, 642, 20, '#ffffff');
    text(ctx, `Move ${c.move} · Jump ${c.jump}`, x + 200, 674, 17, '#e8e2ff');
    text(ctx, `Guard ${c.guard}`, x + 200, 700, 17, '#e8e2ff');
    text(ctx, `Jab ${c.jab} · Heavy ${c.heavy} · Wave ${c.special}`, x + 200, 726, 17, '#ffe9a8');
  });
}

export function drawOverlay(ctx, state) {
  if (state.paused) {
    ctx.fillStyle = 'rgba(5,2,12,0.62)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    outlinedText(ctx, 'PAUSED', 640, 330, 64, '#ffffff');
    text(ctx, 'Press P to resume · R to restart match', 640, 392, 22, '#ffe9a8');
    return;
  }
  if (state.phase === 'intro' || state.phase === 'roundEnd') {
    outlinedText(ctx, state.message, 640, 300, state.message === 'K.O.!' ? 104 : 76, state.message === 'FIGHT!' ? '#53e08a' : '#ffd166');
    if (state.subMessage) text(ctx, state.subMessage, 640, 366, 26, '#ffffff');
  }
  if (state.phase === 'matchEnd') {
    ctx.fillStyle = 'rgba(5,2,12,0.48)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    outlinedText(ctx, state.message, 640, 292, 72, '#ffd166');
    text(ctx, `${state.fighters[state.winner].def.title} claims the Twin Sigils`, 640, 354, 26, '#ffffff');
    text(ctx, `Rounds ${state.wins[0]} — ${state.wins[1]}`, 640, 396, 24, '#9be7ff');
    drawButton(ctx, REMATCH_BUTTON);
    drawButton(ctx, MENU_BUTTON, '#9be7ff');
  }
}

export function drawGame(ctx, state) {
  ctx.save();
  if (state.shake > 0.3) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  drawStage(ctx, state);
  state.fighters.forEach((f) => drawFighter(ctx, f, state.time));
  drawEffects(ctx, state);
  ctx.restore();
  drawHud(ctx, state);
  drawOverlay(ctx, state);
}
