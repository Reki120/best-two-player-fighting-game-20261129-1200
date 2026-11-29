import { MOVES, ROUND_SECONDS, ROUNDS_TO_WIN } from './config.js';
import { attackRect, fighterRect, rectsOverlap, resetFighter, separateFighters, startAttack, updateFighter } from './fighters.js';
import { emptyInput } from './input.js';

export function createMatchState(sound) {
  return {
    screen: 'title',
    mode: 'cpu',
    paused: false,
    phase: 'title',
    phaseTime: 0,
    round: 1,
    wins: [0, 0],
    timer: ROUND_SECONDS,
    fighters: [],
    projectiles: [],
    particles: [],
    floaters: [],
    shake: 0,
    hitstop: 0,
    winner: null,
    roundWinner: null,
    message: '',
    subMessage: '',
    combo: { owner: -1, count: 0, timer: 0 },
    rng: 123456789,
    sound,
    time: 0,
  };
}

export function startMatch(state, mode) {
  state.mode = mode;
  state.screen = 'fight';
  state.wins = [0, 0];
  state.round = 1;
  state.winner = null;
  startRound(state);
}

export function startRound(state) {
  state.phase = 'intro';
  state.phaseTime = 0;
  state.timer = ROUND_SECONDS;
  state.projectiles = [];
  state.particles = [];
  state.floaters = [];
  state.combo = { owner: -1, count: 0, timer: 0 };
  state.roundWinner = null;
  state.message = `ROUND ${state.round}`;
  state.subMessage = 'First to win 2 rounds';
  state.fighters.forEach((f, i) => resetFighter(f, i));
}

function rand(state) {
  state.rng = (state.rng * 1664525 + 1013904223) >>> 0;
  return state.rng / 4294967296;
}

function burst(state, x, y, color, count, power = 1) {
  for (let i = 0; i < count; i++) {
    const a = rand(state) * Math.PI * 2;
    const s = (1.5 + rand(state) * 5) * power;
    state.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, life: 18 + rand(state) * 22, color, size: 2 + rand(state) * 5 });
  }
}

function floater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color, life: 52 });
}

function isBlocking(defender, input, attacker) {
  if (!defender.grounded || defender.attack || defender.hurtTime > 0) return false;
  const away = defender.facing > 0 ? input.left : input.right;
  return input.down || away || defender.blockTime > 0;
}

export function applyHit(state, attacker, defender, move, input, source = 'strike') {
  const blocked = isBlocking(defender, input, attacker);
  const raw = move.damage * attacker.def.power;
  const damage = blocked ? Math.max(1, Math.round(raw * 0.12)) : Math.round(raw);
  defender.hp = Math.max(0, defender.hp - damage);
  defender.flash = 7;
  defender.vx = attacker.facing * move.push * (blocked ? 0.55 : 1);
  if (blocked) {
    defender.blockTime = move.blockstun;
    defender.state = 'block';
    attacker.energy = Math.min(100, attacker.energy + 2);
    defender.energy = Math.min(100, defender.energy + 4);
    burst(state, defender.x - attacker.facing * 28, defender.y - 96, '#9be7ff', 10, 0.7);
    floater(state, defender.x, defender.y - 178, 'BLOCK', '#9be7ff');
    state.sound.play('block');
  } else {
    defender.hurtTime = move.hitstun;
    defender.state = 'hit';
    defender.attack = null;
    attacker.energy = Math.min(100, attacker.energy + move.energy);
    defender.energy = Math.min(100, defender.energy + 5);
    if (state.combo.owner === attacker.index) state.combo.count++;
    else state.combo = { owner: attacker.index, count: 1, timer: 70 };
    state.combo.timer = 70;
    burst(state, defender.x - attacker.facing * 20, defender.y - 104, attacker.def.accent, source === 'projectile' ? 18 : 14, 1);
    floater(state, defender.x, defender.y - 184, `-${damage}`, '#ffffff');
    state.sound.play(move.damage >= 10 ? 'heavy' : 'jab');
  }
  state.hitstop = blocked ? 2 : move.damage >= 10 ? 5 : 3;
  state.shake = Math.max(state.shake, blocked ? 3 : move.damage >= 10 ? 8 : 4);
  if (defender.hp <= 0) endRound(state, attacker.index, 'KO');
}

function endRound(state, winnerIndex, reason) {
  if (state.phase === 'roundEnd' || state.phase === 'matchEnd') return;
  state.phase = 'roundEnd';
  state.phaseTime = 0;
  state.roundWinner = winnerIndex;
  state.message = reason === 'KO' ? 'K.O.!' : 'TIME UP';
  if (winnerIndex === null) {
    state.subMessage = 'Draw — round replayed';
  } else {
    state.wins[winnerIndex]++;
    state.subMessage = `${state.fighters[winnerIndex].name} takes the round`;
    if (state.fighters[1 - winnerIndex].hp <= 0) state.fighters[1 - winnerIndex].state = 'ko';
  }
  state.sound.play('ko');
}

function cpuInput(state, cpu, foe) {
  const input = emptyInput();
  if (state.phase !== 'fight') return input;
  cpu.aiTimer--;
  const dist = Math.abs(foe.x - cpu.x);
  const toward = foe.x > cpu.x ? 'right' : 'left';
  const away = foe.x > cpu.x ? 'left' : 'right';
  const incoming = state.projectiles.some((p) => p.owner === foe.index && Math.abs(p.x - cpu.x) < 190);
  if (incoming && rand(state) < 0.75) input[away] = true;
  if (cpu.aiTimer <= 0) {
    cpu.aiTimer = 10 + Math.floor(rand(state) * 14);
    const roll = rand(state);
    if (dist > 330 && cpu.energy >= 35 && roll < 0.38) cpu.aiPlan = 'special';
    else if (dist > 150) cpu.aiPlan = roll < 0.12 ? 'jumpIn' : 'approach';
    else if (dist > 82) cpu.aiPlan = roll < 0.55 ? 'heavy' : 'approach';
    else cpu.aiPlan = roll < 0.62 ? 'jab' : roll < 0.82 ? 'sweep' : 'retreat';
    if (foe.attack && roll > 0.62) cpu.aiPlan = 'guard';
  }
  if (cpu.aiPlan === 'approach') input[toward] = true;
  if (cpu.aiPlan === 'retreat') input[away] = true;
  if (cpu.aiPlan === 'guard') input.down = true;
  if (cpu.aiPlan === 'jumpIn') { input[toward] = true; input.jump = true; cpu.aiPlan = 'approach'; }
  if (cpu.aiPlan === 'jab' && dist < 112) { input.jab = true; cpu.aiPlan = 'approach'; }
  if (cpu.aiPlan === 'sweep' && dist < 126) { input.down = true; input.jab = true; cpu.aiPlan = 'approach'; }
  if (cpu.aiPlan === 'heavy' && dist < 150) { input.heavy = true; cpu.aiPlan = 'approach'; }
  if (cpu.aiPlan === 'special') { input.special = true; cpu.aiPlan = 'approach'; }
  return input;
}

export function updateMatch(state, inputs) {
  state.time++;
  state.phaseTime++;
  state.shake *= 0.86;
  if (state.combo.timer > 0) state.combo.timer--;
  if (state.combo.timer === 0) state.combo.count = 0;
  state.particles = state.particles.filter((p) => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.life--;
    return p.life > 0;
  });
  state.floaters = state.floaters.filter((f) => { f.y -= 0.7; f.life--; return f.life > 0; });

  if (state.screen !== 'fight' || state.paused) return;
  if (state.hitstop > 0) { state.hitstop--; return; }

  const [a, b] = state.fighters;
  const p2Input = state.mode === 'cpu' ? cpuInput(state, b, a) : inputs[1];
  const frameInputs = [inputs[0], p2Input];

  if (state.phase === 'intro') {
    if (state.phaseTime === 55) { state.message = 'FIGHT!'; state.subMessage = ''; }
    if (state.phaseTime >= 82) { state.phase = 'fight'; state.phaseTime = 0; state.message = ''; }
    return;
  }

  if (state.phase === 'roundEnd') {
    updateFighter(a, emptyInput(), b, state);
    updateFighter(b, emptyInput(), a, state);
    if (state.phaseTime > 150) {
      if (state.wins[0] >= ROUNDS_TO_WIN || state.wins[1] >= ROUNDS_TO_WIN) {
        state.winner = state.wins[0] > state.wins[1] ? 0 : 1;
        state.phase = 'matchEnd';
        state.phaseTime = 0;
        state.message = `${state.fighters[state.winner].name} WINS`;
        state.subMessage = 'Press Enter or click Rematch';
      } else {
        if (state.roundWinner !== null) state.round++;
        startRound(state);
      }
    }
    return;
  }

  if (state.phase !== 'fight') return;
  state.timer -= 1 / 60;
  updateFighter(a, frameInputs[0], b, state);
  updateFighter(b, frameInputs[1], a, state);
  separateFighters(a, b);

  for (const [attacker, defender, defenderInput] of [[a, b, frameInputs[1]], [b, a, frameInputs[0]]]) {
    const hit = attackRect(attacker);
    if (hit && attacker.attack && !attacker.attack.hasHit && rectsOverlap(hit, fighterRect(defender))) {
      attacker.attack.hasHit = true;
      applyHit(state, attacker, defender, MOVES[attacker.attack.kind], defenderInput);
    }
  }

  state.projectiles = state.projectiles.filter((p) => {
    p.x += p.vx;
    p.life--;
    const defender = state.fighters[1 - p.owner];
    const attacker = state.fighters[p.owner];
    const box = { x: p.x - 18, y: p.y - 18, w: 36, h: 36 };
    if (rectsOverlap(box, fighterRect(defender))) {
      applyHit(state, attacker, defender, MOVES.special, frameInputs[defender.index], 'projectile');
      return false;
    }
    if (p.life % 3 === 0) burst(state, p.x, p.y, attacker.def.accent, 1, 0.35);
    return p.life > 0 && p.x > 30 && p.x < 1250;
  });

  if (state.timer <= 0 && state.phase === 'fight') {
    state.timer = 0;
    if (a.hp === b.hp) endRound(state, null, 'TIME');
    else endRound(state, a.hp > b.hp ? 0 : 1, 'TIME');
  }
}
