export const VIEW = { width: 1280, height: 800, groundY: 665, leftWall: 72, rightWall: 1208 };
export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;

export const FIGHTERS = [
  {
    id: 'kaia',
    name: 'KAIA EMBER',
    title: 'The Spark Dancer',
    body: '#ff5b4d',
    dark: '#7c1d2e',
    accent: '#ffd166',
    skin: '#f2b28c',
    hair: '#2b1220',
    speed: 4.35,
    jump: 14.6,
    width: 50,
    height: 154,
    power: 1.0,
  },
  {
    id: 'rook',
    name: 'ROOK TIDE',
    title: 'The Harbor Wall',
    body: '#22b8cf',
    dark: '#17456e',
    accent: '#a7f3d0',
    skin: '#c98d64',
    hair: '#10202e',
    speed: 3.75,
    jump: 13.4,
    width: 62,
    height: 166,
    power: 1.12,
  },
];

export const MOVES = {
  jab: { label: 'Jab', startup: 4, active: 5, recovery: 10, range: 96, damage: 5, push: 4.5, hitstun: 13, blockstun: 7, energy: 7, height: 'mid' },
  heavy: { label: 'Heavy', startup: 11, active: 6, recovery: 23, range: 126, damage: 11, push: 9, hitstun: 21, blockstun: 12, energy: 10, height: 'high' },
  sweep: { label: 'Sweep', startup: 8, active: 6, recovery: 20, range: 112, damage: 7, push: 7, hitstun: 24, blockstun: 10, energy: 8, height: 'low' },
  special: { label: 'Sigil Wave', startup: 14, active: 1, recovery: 25, range: 0, damage: 9, push: 6, hitstun: 17, blockstun: 10, energy: 0, cost: 35, height: 'mid' },
};

export const CONTROLS = [
  { player: 'PLAYER 1', move: 'A / D', jump: 'W', guard: 'S or hold away', jab: 'F', heavy: 'G', special: 'H' },
  { player: 'PLAYER 2', move: 'Left / Right', jump: 'Up', guard: 'Down or hold away', jab: ',', heavy: '.', special: '/' },
];
