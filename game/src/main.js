import { SoundBank } from './audio.js';
import { createMatchState, startMatch, updateMatch } from './combat.js';
import { createFighter } from './fighters.js';
import { InputState } from './input.js';
import { drawGame, drawTitle, MENU_BUTTON, PAUSE_BUTTON, REMATCH_BUTTON, TITLE_BUTTONS } from './render.js';
import { applyShotScene } from './shots.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const input = new InputState();
input.bindCanvas(canvas);
const sound = new SoundBank();
const state = createMatchState(sound);
state.fighters = [createFighter(0), createFighter(1)];

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

function inside(point, rect) {
  return point && point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function begin(mode) {
  sound.unlock();
  sound.play('select');
  startMatch(state, mode);
}

function toTitle() {
  state.screen = 'title';
  state.phase = 'title';
  state.paused = false;
  state.fighters = [createFighter(0), createFighter(1)];
}

function handleUi() {
  if (input.wasPressed('KeyM')) sound.enabled = !sound.enabled;
  if (state.screen === 'title') {
    if (input.wasPressed('Digit1') || input.wasPressed('Enter')) begin('cpu');
    if (input.wasPressed('Digit2')) begin('2p');
    for (const button of TITLE_BUTTONS) if (inside(input.clicked, button)) begin(button.id);
    return;
  }
  if (input.wasPressed('KeyP') || input.wasPressed('Escape') || inside(input.clicked, PAUSE_BUTTON)) {
    state.paused = !state.paused;
    sound.unlock();
  }
  if (input.wasPressed('KeyR')) begin(state.mode);
  if (state.phase === 'matchEnd') {
    if (input.wasPressed('Enter') || inside(input.clicked, REMATCH_BUTTON)) begin(state.mode);
    if (inside(input.clicked, MENU_BUTTON)) toTitle();
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (state.screen === 'title') drawTitle(ctx, state);
  else drawGame(ctx, state);
}

let accumulator = 0;
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  accumulator += Math.min(0.25, (now - last) / 1000);
  last = now;
  handleUi();
  while (accumulator >= 1 / 60) {
    if (state.screen === 'title') state.time++;
    else updateMatch(state, [input.player(0), input.player(1)]);
    accumulator -= 1 / 60;
  }
  render();
  input.endFrame();
}

window.EMBERCLASH = { state, startMatch: (mode) => begin(mode), toTitle };

if (shot) {
  applyShotScene(state, shot);
  render();
  requestAnimationFrame(() => { render(); window.__shotReady = true; });
} else {
  requestAnimationFrame(frame);
}
