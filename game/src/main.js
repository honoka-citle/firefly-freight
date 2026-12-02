// Firefly Freight — entry point. Wires input, world, audio and rendering
// into one requestAnimationFrame loop with a fixed-step simulation, and
// handles the title / play / pause / game-over screens. When the page is
// opened with ?shot=<scene>&seed=<n> it stages that one scene instead and
// renders a single deterministic frame (that is how screenshots are made).

import { STEP } from "./config.js";
import { createAudio } from "./audio.js";
import { createInput } from "./input.js";
import { drawGame, SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE } from "./render.js";
import { stageShot } from "./shots.js";
import {
  createWorld,
  EVENT_CATCH,
  EVENT_GRAZE,
  EVENT_HIT,
  EVENT_OVER,
  EVENT_SHIELD,
  EVENT_SHIELD_BREAK,
  EVENT_WAVE,
} from "./world.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get("seed") ?? "7", 10) || 7;
const world = createWorld(seed);
const input = createInput(canvas);
const audio = createAudio();

let best = 0;
try {
  best = Number.parseInt(window.localStorage.getItem("firefly-freight-best") ?? "0", 10) || 0;
} catch {
  best = 0;
}

function saveBest() {
  if (world.state.score > best) {
    best = world.state.score;
    try {
      window.localStorage.setItem("firefly-freight-best", String(best));
    } catch {
      // Private mode: the best score simply lives for this page only.
    }
  }
}

const shotName = params.get("shot");
if (shotName !== null) {
  const staged = stageShot(shotName, world);
  const bestForShot = staged.screen === SCREEN_OVER ? world.state.score : 0;
  drawGame(ctx, world, staged.screen, bestForShot);
  document.title = `Firefly Freight — ${shotName}`;
  window.__fireflyShot = shotName;
} else {
  let screen = SCREEN_TITLE;
  world.reset(false);
  let accumulator = 0;
  let lastTime = performance.now();

  function startRun() {
    world.reset(true);
    world.state.waveBanner = 1.6;
    screen = SCREEN_PLAY;
    audio.unlock();
  }

  function reactTo(events) {
    if (events & EVENT_CATCH) audio.catch(world.state.combo);
    if (events & EVENT_GRAZE) audio.graze();
    if (events & EVENT_SHIELD) audio.shieldUp();
    if (events & EVENT_SHIELD_BREAK) audio.shieldBreak();
    if (events & EVENT_WAVE) audio.wave();
    if (events & EVENT_HIT) audio.hit();
    if (events & EVENT_OVER) {
      audio.over();
      saveBest();
      screen = SCREEN_OVER;
    }
  }

  function frame(now) {
    const elapsed = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    const snap = input.snapshot();
    const startPressed =
      input.wasPressed("Enter") || input.wasPressed("NumpadEnter") || input.wasPressed("Mouse");

    if (screen === SCREEN_TITLE && startPressed) startRun();
    else if (screen === SCREEN_OVER && startPressed) startRun();
    else if (screen === SCREEN_PLAY && input.wasPressed("KeyP")) screen = SCREEN_PAUSE;
    else if (screen === SCREEN_PAUSE && input.wasPressed("KeyP")) screen = SCREEN_PLAY;

    if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const events = world.step(STEP, snap.move, snap.dash, snap.mouseDown ? snap.mouseX : null);
        reactTo(events);
        if (screen !== SCREEN_PLAY) break;
      }
    } else if (screen === SCREEN_TITLE) {
      // A gentle idle drift behind the title panel.
      world.step(STEP, Math.sin(now / 1400) > 0 ? 1 : -1, false, null);
    }

    drawGame(ctx, world, screen, best);
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
