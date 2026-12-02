// Firefly Freight — the simulation. A lantern cart races along the bottom
// lane catching glowberries and prism plums that rain from the night sky,
// while dodging frost shards and rust meteors. Catches build a combo
// multiplier; grazing a hazard pays a risk bonus; a shield star blocks
// one hit. Every wave the rain falls faster and thicker.

import { CART, FIELD, KIND, SCORE, WAVE_SECONDS } from "./config.js";
import { makeRandom, randomBetween } from "./random.js";

export const EVENT_CATCH = 1;
export const EVENT_HIT = 2;
export const EVENT_GRAZE = 4;
export const EVENT_WAVE = 8;
export const EVENT_SHIELD = 16;
export const EVENT_OVER = 32;
export const EVENT_SHIELD_BREAK = 64;

const ITEM_SIZE = {
  berry: 26,
  plum: 30,
  star: 28,
  shard: 30,
  meteor: 36,
};

export function createWorld(seed) {
  const nextRandom = makeRandom(seed);
  const state = {
    score: 0,
    lives: 3,
    wave: 1,
    combo: 0,
    bestCombo: 0,
    catches: 0,
    grazes: 0,
    shield: false,
    time: 0,
    waveTime: 0,
    over: false,
    started: false,
    shake: 0,
    waveBanner: 0,
    cartX: FIELD.width / 2 - CART.width / 2,
    dashTime: 0,
    dashCooldown: 0,
    dashing: false,
    spawnTimer: 0.4,
    items: [],
    particles: [],
    floaters: [],
  };

  function multiplier() {
    return Math.min(5, 1 + Math.floor(state.combo / 5));
  }

  function spawnItem() {
    const roll = nextRandom();
    let kind = KIND.berry;
    if (roll > 0.97) kind = KIND.star;
    else if (roll > 0.86) kind = KIND.plum;
    else if (roll > 0.62) kind = KIND.shard;
    else if (roll > 0.52 && state.wave >= 2) kind = KIND.meteor;
    const size = ITEM_SIZE[kind];
    const speedBase = 128 + state.wave * 22;
    const speed =
      kind === KIND.meteor
        ? randomBetween(nextRandom, speedBase + 90, speedBase + 170)
        : kind === KIND.shard
          ? randomBetween(nextRandom, speedBase + 30, speedBase + 110)
          : randomBetween(nextRandom, speedBase - 20, speedBase + 70);
    state.items.push({
      kind,
      size,
      x: randomBetween(nextRandom, 24, FIELD.width - 24 - size),
      y: -size - 4,
      speed,
      swayPhase: randomBetween(nextRandom, 0, Math.PI * 2),
      swayAmp: kind === KIND.plum ? 26 : kind === KIND.meteor ? 10 : 0,
      grazed: false,
      active: true,
    });
  }

  function burst(x, y, colour, count) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({
        x,
        y,
        vx: randomBetween(nextRandom, -130, 130),
        vy: randomBetween(nextRandom, -170, 30),
        life: randomBetween(nextRandom, 0.3, 0.7),
        age: 0,
        colour,
        size: randomBetween(nextRandom, 2, 5),
      });
    }
  }

  function floater(x, y, text, colour) {
    state.floaters.push({ x, y, text, colour, age: 0, life: 0.9 });
  }

  function addScore(base, x, y, label) {
    const gained = base * multiplier() * (state.dashing ? 2 : 1);
    state.score += gained;
    floater(x, y, `${label} +${gained}`, "#ffe97a");
  }

  function loseLife(item) {
    if (state.shield) {
      state.shield = false;
      burst(item.x + item.size / 2, item.y + item.size / 2, "#7df9ff", 16);
      floater(state.cartX + CART.width / 2, CART.y - 18, "SHIELD DOWN!", "#7df9ff");
      return EVENT_SHIELD_BREAK;
    }
    state.lives -= 1;
    state.combo = 0;
    state.shake = 0.35;
    burst(item.x + item.size / 2, item.y + item.size / 2, "#ff5470", 22);
    if (state.lives <= 0) {
      state.over = true;
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  function step(dt, move, dash, mouseX) {
    if (state.over) return 0;
    let events = 0;
    state.time += dt;
    if (state.started) {
      state.waveTime += dt;
      if (state.waveTime >= WAVE_SECONDS) {
        state.waveTime = 0;
        state.wave += 1;
        state.score += SCORE.waveClear;
        state.waveBanner = 2.2;
        events |= EVENT_WAVE;
      }
    }
    if (state.waveBanner > 0) state.waveBanner -= dt;
    if (state.shake > 0) state.shake -= dt;

    // Cart movement: keyboard direction, or chase the mouse when it is down.
    let velocity = move * CART.speed;
    if (mouseX !== null && mouseX !== undefined) {
      const centre = state.cartX + CART.width / 2;
      const diff = mouseX - centre;
      if (Math.abs(diff) > 6) velocity = Math.max(-CART.speed, Math.min(CART.speed, diff * 9));
    }
    state.dashCooldown = Math.max(0, state.dashCooldown - dt);
    state.dashing = false;
    if (dash && state.dashCooldown <= 0 && move !== 0) {
      state.dashTime = CART.dashSeconds;
      state.dashCooldown = CART.dashCooldown;
    }
    if (state.dashTime > 0) {
      state.dashTime -= dt;
      state.dashing = true;
      velocity = Math.sign(velocity || move || 1) * CART.dashSpeed;
    }
    state.cartX = Math.max(8, Math.min(FIELD.width - CART.width - 8, state.cartX + velocity * dt));

    // Spawning: thicker and faster every wave.
    if (state.started) {
      state.spawnTimer -= dt;
      const interval = Math.max(0.16, 0.52 - state.wave * 0.038);
      if (state.spawnTimer <= 0) {
        state.spawnTimer = interval * randomBetween(nextRandom, 0.55, 1.25);
        spawnItem();
      }
    }

    const cartTop = CART.y;
    const cartLeft = state.cartX;
    const cartRight = state.cartX + CART.width;
    for (const item of state.items) {
      if (!item.active) continue;
      item.y += item.speed * dt;
      if (item.swayAmp > 0) item.x += Math.sin(state.time * 2.4 + item.swayPhase) * item.swayAmp * dt;
      const itemCentreX = item.x + item.size / 2;
      const overlapsCart =
        item.y + item.size >= cartTop + 6 &&
        item.y <= cartTop + CART.height &&
        itemCentreX > cartLeft - 4 &&
        itemCentreX < cartRight + 4;

      if (overlapsCart) {
        item.active = false;
        if (item.kind === KIND.berry || item.kind === KIND.plum) {
          state.combo += 1;
          state.bestCombo = Math.max(state.bestCombo, state.combo);
          state.catches += 1;
          addScore(item.kind === KIND.plum ? SCORE.plum : SCORE.berry, itemCentreX, cartTop - 12, item.kind === KIND.plum ? "PLUM" : "BERRY");
          burst(itemCentreX, cartTop, item.kind === KIND.plum ? "#ff5fd2" : "#ffd94d", 10);
          events |= EVENT_CATCH;
        } else if (item.kind === KIND.star) {
          state.shield = true;
          state.score += SCORE.star;
          floater(itemCentreX, cartTop - 12, "SHIELD UP!", "#7df9ff");
          burst(itemCentreX, cartTop, "#7df9ff", 14);
          events |= EVENT_SHIELD;
        } else {
          events |= loseLife(item);
        }
        continue;
      }

      // Graze: a hazard slips past within a cart's width of the edge.
      const isHazard = item.kind === KIND.shard || item.kind === KIND.meteor;
      if (isHazard && !item.grazed && item.y > cartTop + CART.height) {
        const gap = itemCentreX < cartLeft ? cartLeft - itemCentreX : itemCentreX - cartRight;
        if (gap > 0 && gap < 44) {
          item.grazed = true;
          state.grazes += 1;
          state.score += SCORE.graze;
          floater(itemCentreX, cartTop - 8, "GRAZE +10", "#aee9ff");
          events |= EVENT_GRAZE;
        }
      }

      if (item.y > FIELD.floorY + 30) {
        item.active = false;
        if (item.kind === KIND.berry || item.kind === KIND.plum) {
          if (state.combo >= 5) floater(itemCentreX, FIELD.floorY - 16, "COMBO LOST", "#9fb4dd");
          state.combo = 0;
        }
      }
    }
    state.items = state.items.filter((item) => item.active);

    for (const particle of state.particles) {
      particle.age += dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 320 * dt;
    }
    state.particles = state.particles.filter((p) => p.age < p.life);
    for (const f of state.floaters) {
      f.age += dt;
      f.y -= 34 * dt;
    }
    state.floaters = state.floaters.filter((f) => f.age < f.life);
    return events;
  }

  function reset(started) {
    state.score = 0;
    state.lives = 3;
    state.wave = 1;
    state.combo = 0;
    state.bestCombo = 0;
    state.catches = 0;
    state.grazes = 0;
    state.shield = false;
    state.time = 0;
    state.waveTime = 0;
    state.over = false;
    state.started = started;
    state.shake = 0;
    state.waveBanner = 0;
    state.cartX = FIELD.width / 2 - CART.width / 2;
    state.dashTime = 0;
    state.dashCooldown = 0;
    state.dashing = false;
    state.spawnTimer = 0.35;
    state.items = [];
    state.particles = [];
    state.floaters = [];
  }

  return { state, step, reset, multiplier };
}
