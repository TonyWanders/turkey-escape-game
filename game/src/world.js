// Gobble Dash: the Great Turkey Escape.
// world.js: the whole game state, rules, farmer chase, hazards and scoring.
// Pure logic: step(dt, input) advances the run; rendering lives in render.js.

import { FARMER, GOAL_DISTANCE, GROUND_Y, RUN, SCORE, SPAWN, STAGES, TURKEY, VIEW } from './config.js';
import { makeRandom, pick, range } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

export const EVENT_NONE = 0;
export const EVENT_OVER = 1;

const PX_PER_METRE = 20;

export function createWorld(seed) {
  const world = {
    seed,
    random: makeRandom(seed),
    screen: SCREEN_TITLE,
    score: 0,
    best: 0,
    distance: 0,
    distancePx: 0,
    lives: RUN.startLives,
    stage: 0,
    stageBanner: 0,
    stageBannerText: '',
    turkey: { x: TURKEY.x, y: GROUND_Y - TURKEY.height, vy: 0, onGround: true, ducking: false },
    farmerGap: FARMER.startGap,
    speed: 0,
    stumble: 0,
    invincible: 0,
    obstacles: [],
    pickups: [],
    particles: [],
    nextSpawnPx: 420,
    time: 0,
    message: '',
    messageTime: 0,
    prevJumpHeld: false,
    queueJump: false,
    alarmPlayed: false,
    overReason: '',

    reset() {
      this.random = makeRandom(this.seed);
      this.screen = SCREEN_PLAY;
      this.score = 0;
      this.distance = 0;
      this.distancePx = 0;
      this.lives = RUN.startLives;
      this.stage = 0;
      this.stageBanner = 0;
      this.stageBannerText = STAGES[0].name;
      this.turkey = { x: TURKEY.x, y: GROUND_Y - TURKEY.height, vy: 0, onGround: true, ducking: false };
      this.farmerGap = FARMER.startGap;
      this.speed = 0;
      this.stumble = 0;
      this.invincible = 0;
      this.obstacles = [];
      this.pickups = [];
      this.particles = [];
      this.nextSpawnPx = 420;
      this.time = 0;
      this.message = '';
      this.messageTime = 0;
      this.prevJumpHeld = false;
      this.queueJump = false;
      this.alarmPlayed = false;
      this.overReason = '';
    },

    stageFor(distance) {
      for (let i = STAGES.length - 1; i >= 0; i -= 1) {
        if (distance >= STAGES[i].from) return i;
      }
      return 0;
    },

    turkeyBox() {
      const t = this.turkey;
      const height = t.ducking ? TURKEY.duckHeight : TURKEY.height;
      // On the ground the box sits on the ground (ducking shrinks it from the
      // top); in the air the box follows the turkey's real height.
      const y = t.onGround ? GROUND_Y - height : t.y;
      return { x: t.x, y, w: TURKEY.width, h: height };
    },

    farmerX() {
      return this.turkey.x - this.farmerGap - 72;
    },

    spawnPattern() {
      const stage = this.stage;
      const table = stage === 0
        ? ['fence', 'hay', 'puddle', 'knifeGround', 'fence', 'cornRow']
        : stage === 1
          ? ['fence', 'hay', 'knifeLow', 'knifeGround', 'puddle', 'fence', 'cornRow', 'hay']
          : ['oven', 'knifeLow', 'knifeGround', 'oven', 'fence', 'knifeLow', 'cornRow', 'oven'];
      const kind = pick(this.random, table);
      const x = VIEW.width + 60;
      if (kind === 'cornRow') {
        for (let i = 0; i < 4; i += 1) {
          this.pickups.push({
            kind: this.random() < 0.15 ? 'golden' : 'corn',
            x: x + i * 56,
            y: this.random() < 0.5 ? GROUND_Y - 52 : GROUND_Y - 150,
            taken: false,
          });
        }
        return;
      }
      if (kind === 'fence') this.obstacles.push({ kind, x, y: GROUND_Y - 66, w: 46, h: 66, hit: false });
      if (kind === 'hay') this.obstacles.push({ kind, x, y: GROUND_Y - 52, w: 74, h: 52, hit: false });
      if (kind === 'puddle') this.obstacles.push({ kind, x, y: GROUND_Y - 14, w: 130, h: 14, hit: false });
      if (kind === 'knifeGround') this.obstacles.push({ kind: 'knife', x, y: GROUND_Y - 26, w: 64, h: 24, low: false, hit: false });
      if (kind === 'knifeLow') this.obstacles.push({ kind: 'knife', x, y: GROUND_Y - 90, w: 64, h: 24, low: true, hit: false });
      if (kind === 'oven') {
        this.obstacles.push({ kind, x, y: GROUND_Y - 110, w: 72, h: 110, hit: false, flame: 0.4, flameOn: false, flameTimer: range(this.random, 0.2, 0.9) });
      }
      if (this.random() < SPAWN.cornChance) {
        this.pickups.push({
          kind: this.random() < SPAWN.goldenChance ? 'golden' : 'corn',
          x: x + range(this.random, 90, 200),
          y: this.random() < 0.5 ? GROUND_Y - 52 : GROUND_Y - 150,
          taken: false,
        });
      }
      if (this.random() < SPAWN.featherChance && this.lives < RUN.startLives) {
        this.pickups.push({ kind: 'feather', x: x + 260, y: GROUND_Y - 60, taken: false });
      }
    },

    burst(x, y, color, count) {
      for (let i = 0; i < count; i += 1) {
        this.particles.push({
          x, y,
          vx: range(this.random, -160, 160),
          vy: range(this.random, -260, -40),
          life: range(this.random, 0.4, 0.9),
          maxLife: 0.9,
          color,
          size: range(this.random, 3, 7),
        });
      }
    },

    loseLife(audio, reason) {
      if (this.invincible > 0) return;
      this.lives -= 1;
      this.invincible = RUN.invincibleSeconds;
      this.stumble = RUN.stumbleSeconds;
      this.farmerGap -= 40;
      const box = this.turkeyBox();
      this.burst(box.x + box.w / 2, box.y + 20, '#ffffff', 14);
      this.burst(box.x + box.w / 2, box.y + 30, '#8a5a2b', 10);
      if (audio) audio.hurt();
      this.message = reason;
      this.messageTime = 1.4;
      if (this.lives <= 0) this.endRun(SCREEN_CAUGHT, 'The carving knife got you.', audio);
    },

    stumbleHit(audio, reason) {
      if (this.stumble > 0) return;
      this.stumble = RUN.stumbleSeconds;
      this.farmerGap -= FARMER.stumbleGain;
      if (audio) audio.stumble();
      this.message = reason;
      this.messageTime = 1.2;
    },

    endRun(screen, reason, audio) {
      this.screen = screen;
      this.overReason = reason;
      this.speed = 0;
      if (screen === SCREEN_ESCAPED) {
        this.score += 500;
        if (audio) audio.escaped();
      } else if (audio) audio.caught();
      if (this.score > this.best) this.best = this.score;
    },

    step(dt, input, audio) {
      if (this.screen !== SCREEN_PLAY) return EVENT_NONE;
      this.time += dt;
      if (this.stumble > 0) this.stumble -= dt;
      if (this.invincible > 0) this.invincible -= dt;
      if (this.stageBanner > 0) this.stageBanner -= dt;
      if (this.messageTime > 0) this.messageTime -= dt;

      const t = this.turkey;
      const jumpHeld = input.jumpHeld();
      const jumpPressed = (jumpHeld && !this.prevJumpHeld) || this.queueJump;
      this.queueJump = false;
      this.prevJumpHeld = jumpHeld;
      t.ducking = input.duckHeld() && t.onGround;

      if (jumpPressed && t.onGround && !t.ducking) {
        t.vy = TURKEY.jumpVelocity;
        t.onGround = false;
        if (audio) audio.jump();
      }
      if (!t.onGround) {
        t.vy += TURKEY.gravity * dt;
        t.y += t.vy * dt;
        if (t.y >= GROUND_Y - TURKEY.height) {
          t.y = GROUND_Y - TURKEY.height;
          t.vy = 0;
          t.onGround = true;
        }
      }

      let speed = RUN.baseSpeed + this.stage * RUN.speedPerStage;
      if (input.sprintHeld()) speed += TURKEY.sprintBonus;
      if (input.slowHeld()) speed -= TURKEY.slowPenalty;
      if (this.stumble > 0) speed = 0;
      let inPuddle = false;
      const box = this.turkeyBox();
      for (const o of this.obstacles) {
        if (o.kind === 'puddle' && t.onGround && o.x < box.x + box.w && o.x + o.w > box.x) inPuddle = true;
      }
      if (inPuddle) speed *= 0.55;
      this.speed = speed;

      const move = speed * dt;
      this.distancePx += move;
      this.distance = this.distancePx / PX_PER_METRE;
      this.score += (move / PX_PER_METRE) * SCORE.perMetre;

      const farmerSpeed = FARMER.baseSpeed + this.stage * FARMER.speedPerStage;
      this.farmerGap += (speed - farmerSpeed) * dt;
      if (this.farmerGap > FARMER.maxGap) this.farmerGap = FARMER.maxGap;
      if (this.farmerGap < FARMER.dangerGap && !this.alarmPlayed) {
        this.alarmPlayed = true;
        if (audio) audio.alarm();
        this.message = 'The farmer is right behind you! Sprint!';
        this.messageTime = 1.4;
      }
      if (this.farmerGap > FARMER.dangerGap + 60) this.alarmPlayed = false;
      if (this.farmerGap <= FARMER.catchGap) {
        this.endRun(SCREEN_CAUGHT, 'Farmer Bram caught you by the tail feathers.', audio);
        return EVENT_OVER;
      }

      const newStage = this.stageFor(this.distance);
      if (newStage !== this.stage) {
        this.stage = newStage;
        this.score += SCORE.stageBonus;
        this.stageBanner = 2.2;
        this.stageBannerText = STAGES[newStage].name;
        if (audio) audio.stage();
      }
      if (this.distance >= GOAL_DISTANCE) {
        this.endRun(SCREEN_ESCAPED, 'You made it to the woods. Thanksgiving is cancelled for you.', audio);
        return EVENT_OVER;
      }

      while (this.distancePx >= this.nextSpawnPx) {
        this.spawnPattern();
        const gap = range(this.random, SPAWN.minGapPx, SPAWN.maxGapPx) - this.stage * 36;
        this.nextSpawnPx += Math.max(230, gap);
      }

      for (const o of this.obstacles) {
        // Every danger moves at the scroll speed: a faster knife would catch up
        // to the obstacle ahead of it and arrive on top of it, which no jump
        // or duck can answer.
        o.x -= speed * dt;
        if (o.kind === 'oven') {
          o.flameTimer -= dt;
          if (o.flameTimer <= 0) {
            o.flameOn = !o.flameOn;
            o.flameTimer = o.flameOn ? 1.1 : 1.0;
          }
        }
      }
      this.obstacles = this.obstacles.filter((o) => o.x + o.w > -220);

      for (const p of this.pickups) p.x -= speed * dt;
      this.pickups = this.pickups.filter((p) => !p.taken && p.x > -80);

      const freshBox = this.turkeyBox();
      for (const o of this.obstacles) {
        if (o.hit) continue;
        const overlapX = o.x < freshBox.x + freshBox.w - 6 && o.x + o.w > freshBox.x + 6;
        if (!overlapX) continue;
        if (o.kind === 'fence' || o.kind === 'hay') {
          const feet = freshBox.y + freshBox.h;
          // The turkey's feet may dip a little into the top of a fence or a
          // hay bale and still clear it; only a deep hit trips it.
          if (feet > o.y + 44) {
            o.hit = true;
            this.stumbleHit(audio, o.kind === 'fence' ? 'Tripped on the fence!' : 'Bounced off the hay bale!');
          }
        } else if (o.kind === 'knife') {
          const overlapY = o.y < freshBox.y + freshBox.h - 4 && o.y + o.h > freshBox.y + 4;
          if (overlapY) {
            o.hit = true;
            this.loseLife(audio, o.low ? 'Duck under the low knives!' : 'Jump the ground knives!');
          }
        } else if (o.kind === 'oven') {
          const feet = freshBox.y + freshBox.h;
          // Flames burn a turkey that runs into the oven on the ground; jumping
          // clean over it is always safe from the flames (a mistimed jump can
          // still clatter into the oven itself).
          if (o.flameOn && this.turkey.onGround) {
            o.hit = true;
            this.loseLife(audio, 'The oven flames singed your feathers!');
          } else if (feet > o.y + 44) {
            o.hit = true;
            this.stumbleHit(audio, 'Clattered into the oven!');
          }
        }
      }

      for (const p of this.pickups) {
        if (p.taken) continue;
        const px = p.x;
        const py = p.y;
        if (px > freshBox.x - 26 && px < freshBox.x + freshBox.w + 26 && py > freshBox.y - 26 && py < freshBox.y + freshBox.h + 26) {
          p.taken = true;
          if (p.kind === 'corn') {
            this.score += SCORE.corn;
            this.burst(px, py, '#ffd23e', 8);
            if (audio) audio.pickup();
          } else if (p.kind === 'golden') {
            this.score += SCORE.goldenCorn;
            this.burst(px, py, '#ffbf00', 14);
            if (audio) audio.golden();
          } else if (p.kind === 'feather') {
            this.lives = Math.min(RUN.startLives, this.lives + 1);
            this.burst(px, py, '#ffffff', 12);
            if (audio) audio.golden();
            this.message = 'A lucky feather! +1 life.';
            this.messageTime = 1.4;
          }
        }
      }

      for (const pt of this.particles) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 500 * dt;
        pt.life -= dt;
      }
      this.particles = this.particles.filter((pt) => pt.life > 0);

      return this.screen === SCREEN_PLAY ? EVENT_NONE : EVENT_OVER;
    },
  };
  return world;
}
