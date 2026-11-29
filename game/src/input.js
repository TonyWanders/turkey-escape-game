// Gobble Dash: the Great Turkey Escape.
// input.js: keyboard and mouse state, shared by the game loop and the menus.

export const KEYS = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  duck: ['ArrowDown', 'KeyS'],
  sprint: ['ArrowRight', 'KeyD'],
  slow: ['ArrowLeft', 'KeyA'],
  start: ['Enter', 'Space'],
  restart: ['KeyR', 'Enter', 'Space'],
  pause: ['KeyP'],
  mute: ['KeyM'],
};

export function createInput() {
  return {
    held: new Set(),
    pressed: new Set(),
    mouseClicked: false,
    mouseX: 0,
    mouseY: 0,
    jumpHeld() {
      return KEYS.jump.some((code) => this.held.has(code));
    },
    duckHeld() {
      return KEYS.duck.some((code) => this.held.has(code));
    },
    sprintHeld() {
      return KEYS.sprint.some((code) => this.held.has(code));
    },
    slowHeld() {
      return KEYS.slow.some((code) => this.held.has(code));
    },
    consumePressed(code) {
      if (this.pressed.has(code)) {
        this.pressed.delete(code);
        return true;
      }
      return false;
    },
    consumeClick() {
      if (this.mouseClicked) {
        this.mouseClicked = false;
        return true;
      }
      return false;
    },
    endFrame() {
      this.pressed.clear();
      this.mouseClicked = false;
    },
  };
}

export function attachInput(input, target) {
  target.addEventListener('keydown', (event) => {
    if (KEYS.jump.includes(event.code) || event.code === 'Space') event.preventDefault();
    if (!event.repeat) input.pressed.add(event.code);
    input.held.add(event.code);
  });
  target.addEventListener('keyup', (event) => {
    input.held.delete(event.code);
  });
  target.addEventListener('blur', () => {
    input.held.clear();
  });
  return input;
}

export function attachMouse(input, canvas) {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * 800;
    input.mouseClicked = true;
    input.pressed.add('PointerJump');
  });
  return input;
}
