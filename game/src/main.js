// Gobble Dash: the Great Turkey Escape.
// main.js: the game loop, menus, pause and mute, and the ?shot= staged scenes.

import { VIEW } from './config.js';
import { attachInput, attachMouse, createInput, KEYS } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'gobble-dash-best';

function loadBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    const value = raw === null ? 0 : Number(raw);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(Math.floor(value)));
  } catch {
    // Storage may be unavailable; the best score is a nicety, not the game.
  }
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = attachMouse(attachInput(createInput(), window), canvas);
const audio = createAudio();
const world = createWorld(20261128);
world.best = loadBest();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, world);
  render(ctx, world);
  window.__game = { world, input, shot: true };
} else {
  window.__game = { world, input, audio, shot: false };
  let last = performance.now();
  let titleTime = 0;

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;

    if (world.screen === SCREEN_TITLE) {
      titleTime += dt;
      world.time = titleTime;
      if (KEYS.start.some((code) => input.consumePressed(code)) || input.consumeClick()) {
        audio.ensure();
        audio.gobble();
        world.reset();
        titleTime = 0;
      }
    } else if (world.screen === SCREEN_PLAY) {
      if (input.consumePressed('KeyP')) {
        world.screen = SCREEN_PAUSED;
      } else if (input.consumePressed('KeyM')) {
        audio.muted = !audio.muted;
      } else {
        // A quick tap can fall between two frames, so a jump key press or a
        // mouse click queues one jump instead of relying on the held key.
        if (KEYS.jump.some((code) => input.consumePressed(code)) || input.consumePressed('PointerJump')) {
          world.queueJump = true;
        }
        world.step(dt, input, audio);
        if (world.score > world.best) {
          world.best = world.score;
          saveBest(world.best);
        }
      }
    } else if (world.screen === SCREEN_PAUSED) {
      if (input.consumePressed('KeyP')) world.screen = SCREEN_PLAY;
    } else if (world.screen === SCREEN_CAUGHT || world.screen === SCREEN_ESCAPED) {
      if (KEYS.restart.some((code) => input.consumePressed(code)) || input.consumeClick()) {
        audio.ensure();
        world.reset();
      }
    }

    render(ctx, world);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
