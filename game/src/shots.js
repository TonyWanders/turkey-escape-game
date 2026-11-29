// Gobble Dash: the Great Turkey Escape.
// shots.js: staged screenshot scenes. Each one plays the real rules forward from a
// fresh world for a fixed distance, steered by a simple autopilot, so every frame is
// what a real run looks like and the same seed always gives the same frame.

import { TURKEY } from './config.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const SAMPLE = 1 / 60;
const PLAY_DISTANCE = 180;
const KITCHEN_DISTANCE = 1020;
const END_LIMIT_SECONDS = 400;

function fakeInput() {
  return {
    jump: false,
    duck: false,
    sprint: false,
    slow: false,
    jumpHeld() { return this.jump; },
    duckHeld() { return this.duck; },
    sprintHeld() { return this.sprint; },
    slowHeld() { return this.slow; },
  };
}

/** Pick jump, duck or sprint from the nearest danger ahead of the turkey. */
function autopilot(world, input) {
  const t = world.turkey;
  const nose = t.x + TURKEY.width;
  input.jump = false;
  input.duck = false;
  input.sprint = world.farmerGap < 240;
  // Jump timing comes from the jump arc itself: the turkey's feet stay above
  // a danger's top only between two moments of the jump, so the danger's whole
  // passage under the turkey must fit inside that window. Jumping earlier
  // lands the turkey on the danger's tail; jumping later never gets airborne.
  // Lift the turkey needs to clear the danger's top (feet above it with room).
  const JUMP_V = 950;
  const JUMP_G = 2600;
  let lowKnifeArrival = Infinity;
  let jumpArrival = Infinity;
  for (const o of world.obstacles) {
    const gap = o.x - nose;
    const behind = o.kind === 'knife' ? -140 : -70;
    if (gap < behind || gap > 460) continue;
    const closing = world.speed;
    const arrival = gap / Math.max(1, closing);
    if (o.kind === 'knife' && o.low) {
      if (arrival < lowKnifeArrival) lowKnifeArrival = arrival;
    } else {
      const lift = o.kind === 'knife' ? 30 : 700 - o.y - 44;
      const disc = JUMP_V * JUMP_V - 4 * (JUMP_G / 2) * lift;
      if (disc < 0) continue;
      const root = Math.sqrt(disc);
      const tStart = (JUMP_V - root) / JUMP_G;
      const tEnd = (JUMP_V + root) / JUMP_G;
      const overlap = (TURKEY.width + o.w) / closing;
      const lo = tStart + 0.02;
      const hi = tEnd - overlap - 0.02;
      if (arrival >= lo && arrival <= hi && arrival < jumpArrival) jumpArrival = arrival;
    }
  }
  // A low knife owns the air above it: never jump into one's path. Duck when
  // one is close. A jump is still safe when the knife arrives while the turkey
  // is high in its arc (its whole pass fits between takeoff and descent) or
  // after the turkey has landed; otherwise hold the jump and take the stumble.
  let action = null;
  if (lowKnifeArrival < 0.55) action = 'duck';
  else if (jumpArrival < Infinity) {
    const landsAfter = lowKnifeArrival > jumpArrival + 0.73;
    const passesWhileHigh = lowKnifeArrival > jumpArrival + 0.09 && lowKnifeArrival < jumpArrival + 0.36;
    if (lowKnifeArrival === Infinity || landsAfter || passesWhileHigh) action = 'jump';
  }
  if (action === 'jump' && t.onGround) input.jump = true;
  if (action === 'duck' && t.onGround) input.duck = true;
  return input;
}

function runTo(world, targetDistance, limitSeconds) {
  const input = fakeInput();
  const steps = Math.floor(limitSeconds / SAMPLE);
  for (let i = 0; i < steps; i += 1) {
    if (world.screen !== SCREEN_PLAY) break;
    if (world.distance >= targetDistance) break;
    autopilot(world, input);
    world.step(SAMPLE, input, null);
  }
}

/**
 * Set `world` to the named scene (start, play, kitchen or end) and return the
 * screen to draw. Any other name is the title screen.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    runTo(world, PLAY_DISTANCE, 60);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'kitchen') {
    runTo(world, KITCHEN_DISTANCE, 200);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    runTo(world, 1400, END_LIMIT_SECONDS);
    if (world.screen === SCREEN_PLAY) {
      world.endRun(SCREEN_ESCAPED, 'You made it to the woods. Thanksgiving is cancelled for you.', null);
    }
    return { screen: world.screen === SCREEN_ESCAPED ? SCREEN_ESCAPED : SCREEN_CAUGHT };
  }
  world.screen = SCREEN_TITLE;
  world.time = 2.0;
  return { screen: SCREEN_TITLE };
}
