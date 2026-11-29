const BINDINGS = [
  { left: 'KeyA', right: 'KeyD', jump: 'KeyW', down: 'KeyS', jab: 'KeyF', heavy: 'KeyG', special: 'KeyH' },
  { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', down: 'ArrowDown', jab: 'Comma', heavy: 'Period', special: 'Slash' },
];

export class InputState {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    this.clicked = null;
    window.addEventListener('keydown', (event) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.code);
      this.down.add(event.code);
    });
    window.addEventListener('keyup', (event) => this.down.delete(event.code));
    window.addEventListener('blur', () => this.down.clear());
  }

  bindCanvas(canvas) {
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.clicked = {
        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      };
    });
  }

  isDown(code) { return this.down.has(code); }
  wasPressed(code) { return this.pressed.has(code); }

  player(index) {
    const b = BINDINGS[index];
    return {
      left: this.isDown(b.left),
      right: this.isDown(b.right),
      jump: this.wasPressed(b.jump),
      down: this.isDown(b.down),
      jab: this.wasPressed(b.jab),
      heavy: this.wasPressed(b.heavy),
      special: this.wasPressed(b.special),
    };
  }

  endFrame() {
    this.pressed.clear();
    this.clicked = null;
  }
}

export function emptyInput() {
  return { left: false, right: false, jump: false, down: false, jab: false, heavy: false, special: false };
}
