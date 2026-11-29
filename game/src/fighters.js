import { FIGHTERS, MOVES, VIEW } from './config.js';

export function createFighter(index) {
  const def = FIGHTERS[index];
  return {
    index,
    def,
    name: def.name,
    x: index === 0 ? 360 : 920,
    y: VIEW.groundY,
    vx: 0,
    vy: 0,
    facing: index === 0 ? 1 : -1,
    hp: 100,
    maxHp: 100,
    energy: 45,
    state: 'idle',
    stateTime: 0,
    attack: null,
    hurtTime: 0,
    blockTime: 0,
    crouching: false,
    grounded: true,
    walkPhase: 0,
    flash: 0,
    aiTimer: 0,
    aiPlan: null,
  };
}

export function resetFighter(fighter, index) {
  const fresh = createFighter(index);
  Object.assign(fighter, fresh);
}

export function fighterRect(f) {
  const h = f.crouching && f.grounded ? f.def.height * 0.68 : f.def.height;
  return { x: f.x - f.def.width / 2, y: f.y - h, w: f.def.width, h };
}

export function attackRect(f) {
  if (!f.attack) return null;
  const move = MOVES[f.attack.kind];
  if (!move || move.range === 0) return null;
  const frame = f.attack.frame;
  if (frame < move.startup || frame >= move.startup + move.active) return null;
  const y = move.height === 'low' ? f.y - 34 : move.height === 'high' ? f.y - 132 : f.y - 96;
  const x = f.facing > 0 ? f.x + 18 : f.x - 18 - move.range;
  return { x, y, w: move.range, h: move.height === 'low' ? 30 : 44 };
}

export function rectsOverlap(a, b) {
  return a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function startAttack(f, kind, state) {
  const move = MOVES[kind];
  if (!move || f.attack || f.hurtTime > 0 || f.blockTime > 0 || f.hp <= 0) return false;
  if (kind === 'special') {
    if (f.energy < move.cost) return false;
    f.energy -= move.cost;
  }
  f.attack = { kind, frame: 0, hasHit: false, fired: false };
  f.state = 'attack';
  f.stateTime = 0;
  if (f.grounded) f.vx = 0;
  if (kind === 'special') state.sound.play('special');
  return true;
}

export function updateFighter(f, input, opponent, state) {
  f.stateTime++;
  f.flash = Math.max(0, f.flash - 1);
  if (f.hp <= 0) {
    f.state = 'ko';
    f.vy += 0.8;
    f.y = Math.min(VIEW.groundY, f.y + f.vy);
    return;
  }
  if (f.hurtTime > 0) {
    f.hurtTime--;
    f.state = 'hit';
  } else if (f.blockTime > 0) {
    f.blockTime--;
    f.state = 'block';
  } else if (f.attack) {
    f.state = 'attack';
    f.attack.frame++;
    const move = MOVES[f.attack.kind];
    if (f.attack.kind === 'special' && !f.attack.fired && f.attack.frame >= move.startup) {
      f.attack.fired = true;
      state.projectiles.push({
        owner: f.index,
        x: f.x + f.facing * 58,
        y: f.y - 104,
        vx: f.facing * 9.2,
        life: 110,
        damage: move.damage,
      });
    }
    if (f.attack.frame >= move.startup + move.active + move.recovery) f.attack = null;
  } else {
    const away = f.facing > 0 ? input.left : input.right;
    f.crouching = input.down && f.grounded;
    const guarding = f.grounded && (input.down || away);
    if (input.jab) startAttack(f, f.crouching ? 'sweep' : 'jab', state);
    else if (input.heavy) startAttack(f, 'heavy', state);
    else if (input.special) startAttack(f, 'special', state);
    else if (input.jump && f.grounded) {
      f.vy = -f.def.jump;
      f.grounded = false;
      f.state = 'jump';
      state.sound.play('jump');
    } else if (guarding) {
      f.state = 'block';
      f.vx = 0;
    } else if (input.left || input.right) {
      f.state = f.grounded ? 'walk' : 'jump';
      f.vx = (input.right ? 1 : -1) * f.def.speed;
      f.walkPhase += 0.22;
    } else {
      f.state = f.grounded ? (f.crouching ? 'crouch' : 'idle') : 'jump';
      f.vx = 0;
    }
  }

  if (!f.grounded || f.vy !== 0) {
    f.vy += 0.82;
    f.y += f.vy;
    if (f.y >= VIEW.groundY) {
      f.y = VIEW.groundY;
      f.vy = 0;
      f.grounded = true;
    }
  }
  f.x += f.vx;
  if (f.hurtTime > 0 || f.blockTime > 0) f.vx *= 0.82;
  f.x = Math.max(VIEW.leftWall, Math.min(VIEW.rightWall, f.x));
  if (f.grounded && !f.attack && f.hurtTime === 0) f.facing = opponent.x >= f.x ? 1 : -1;
  f.energy = Math.min(100, f.energy + 0.035);
}

export function separateFighters(a, b) {
  if (!a.grounded || !b.grounded || a.hp <= 0 || b.hp <= 0) return;
  const min = 58;
  const dx = b.x - a.x;
  if (Math.abs(dx) < min) {
    const push = (min - Math.abs(dx)) / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x -= dir * push;
    b.x += dir * push;
  }
}
