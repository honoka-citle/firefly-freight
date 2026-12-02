// Screenshot scenes behind ?shot=cover|play|wave|over. Each scene runs the
// real simulation forward from a fresh world with a simple autopilot, so
// every screenshot is a frame the game itself can reach, and the same seed
// always produces the same frame.

import { CART, FIELD, KIND, STEP } from "./config.js";
import { EVENT_OVER } from "./world.js";
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from "./render.js";

const COVER_SECONDS = 5;
const PLAY_SECONDS = 21;
const WAVE_SECONDS_PLAYED = 41;
const END_LIMIT_SECONDS = 420;

function hazardHitsAt(state, cartX, secondsAhead) {
  for (let t = 1 / 30; t <= secondsAhead; t += 1 / 30) {
    for (const item of state.items) {
      if (item.kind !== KIND.shard && item.kind !== KIND.meteor) continue;
      const y = item.y + item.speed * t;
      if (y + item.size >= CART.y + 4 && y <= CART.y + CART.height + 6) {
        const centre = item.x + item.size / 2;
        if (centre > cartX - 14 && centre < cartX + CART.width + 14) return true;
      }
    }
  }
  return false;
}

function nearestFruitCentre(state) {
  let best = null;
  let bestY = -Infinity;
  for (const item of state.items) {
    if (item.kind === KIND.shard || item.kind === KIND.meteor) continue;
    if (item.y > bestY && item.y < CART.y - 30) {
      bestY = item.y;
      best = item.x + item.size / 2;
    }
  }
  return best;
}

function autopilot(state, care) {
  const centre = state.cartX + CART.width / 2;
  const target = nearestFruitCentre(state) ?? FIELD.width / 2;
  const wanted = target > centre + 10 ? 1 : target < centre - 10 ? -1 : 0;
  const horizon = care ? 0.65 : 0.18;
  if (!hazardHitsAt(state, state.cartX + wanted * CART.speed * 0.12, horizon)) return wanted;
  for (const dir of [0, -wanted, -1, 1]) {
    const trialX = Math.max(8, Math.min(FIELD.width - CART.width - 8, state.cartX + dir * CART.speed * 0.12));
    if (!hazardHitsAt(state, trialX, horizon)) return dir;
  }
  return wanted;
}

function recklessPilot(state) {
  // The game-over scene's pilot: it chases the lowest fruit greedily and
  // never looks up, so falling shards catch it the way they catch a
  // distracted player — the run genuinely ends, it is not staged by hand.
  const centre = state.cartX + CART.width / 2;
  let target = null;
  let lowest = -Infinity;
  for (const item of state.items) {
    if (item.kind === KIND.shard || item.kind === KIND.meteor) continue;
    if (item.y > lowest) {
      lowest = item.y;
      target = item.x + item.size / 2;
    }
  }
  if (target === null) return 0;
  return target > centre + 6 ? 1 : target < centre - 6 ? -1 : 0;
}

function runScene(world, seconds, care) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const move = autopilot(world.state, care);
    if (world.step(STEP, move, false, null) & EVENT_OVER) break;
  }
}

function runRecklessScene(world, seconds) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (world.step(STEP, recklessPilot(world.state), false, null) & EVENT_OVER) break;
  }
}

export function stageShot(name, world) {
  world.reset(true);
  if (name === "play") {
    runScene(world, PLAY_SECONDS, true);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === "wave") {
    runScene(world, WAVE_SECONDS_PLAYED, true);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === "over") {
    runRecklessScene(world, END_LIMIT_SECONDS);
    const over = world.state.lives === 0;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  runScene(world, COVER_SECONDS, true);
  return { screen: SCREEN_TITLE, best: 0 };
}
