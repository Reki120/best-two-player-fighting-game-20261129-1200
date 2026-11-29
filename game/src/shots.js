import { MOVES } from './config.js';
import { startMatch } from './combat.js';

function setFighter(f, values) {
  Object.assign(f, values);
}

export function applyShotScene(state, name) {
  state.rng = 987654321;
  if (name === 'title') {
    state.screen = 'title';
    state.phase = 'title';
    setFighter(state.fighters[0], { x: 390, y: 665, facing: 1, state: 'idle', hp: 100, energy: 70 });
    setFighter(state.fighters[1], { x: 890, y: 665, facing: -1, state: 'idle', hp: 100, energy: 70 });
    return;
  }

  startMatch(state, '2p');
  state.phase = 'fight';
  state.phaseTime = 0;
  state.message = '';
  state.subMessage = '';
  const [a, b] = state.fighters;

  if (name === 'special') {
    state.timer = 37;
    state.round = 2;
    state.wins = [1, 0];
    setFighter(a, { x: 390, hp: 76, energy: 24, attack: { kind: 'special', frame: 18, hasHit: false, fired: true }, state: 'attack' });
    setFighter(b, { x: 930, hp: 64, energy: 58, state: 'block', blockTime: 8 });
    state.projectiles = [{ owner: 0, x: 690, y: 561, vx: 9.2, life: 80, damage: MOVES.special.damage }];
    state.floaters = [{ x: 930, y: 470, text: 'BLOCK', color: '#9be7ff', life: 50 }];
    return;
  }

  if (name === 'winner') {
    state.phase = 'matchEnd';
    state.winner = 0;
    state.round = 3;
    state.wins = [2, 1];
    state.timer = 18;
    state.message = 'KAIA EMBER WINS';
    setFighter(a, { x: 470, hp: 42, energy: 66, state: 'idle' });
    setFighter(b, { x: 850, hp: 0, energy: 20, state: 'ko' });
    state.particles = Array.from({ length: 34 }, (_, i) => ({
      x: 470 + ((i * 47) % 220) - 110,
      y: 430 + ((i * 31) % 150),
      vx: 0,
      vy: 0,
      life: 36,
      color: i % 2 ? '#ffd166' : '#ff8a75',
      size: 3 + (i % 4),
    }));
    return;
  }

  state.timer = 42;
  state.round = 3;
  state.wins = [1, 1];
  setFighter(a, { x: 500, hp: 72, energy: 48, attack: { kind: 'heavy', frame: MOVES.heavy.startup + 2, hasHit: true, fired: false }, state: 'attack' });
  setFighter(b, { x: 682, hp: 58, energy: 39, state: 'hit', hurtTime: 12, flash: 5 });
  state.combo = { owner: 0, count: 3, timer: 70 };
  state.floaters = [
    { x: 700, y: 452, text: '-12', color: '#ffffff', life: 52 },
    { x: 598, y: 515, text: 'HEAVY', color: '#ffd166', life: 44 },
  ];
  state.particles = Array.from({ length: 28 }, (_, i) => ({
    x: 620 + ((i * 29) % 90) - 45,
    y: 535 + ((i * 41) % 90) - 45,
    vx: 0,
    vy: 0,
    life: 34,
    color: i % 3 ? '#ffd166' : '#ffffff',
    size: 2 + (i % 5),
  }));
}
