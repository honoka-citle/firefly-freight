// Firefly Freight — all drawing. One canvas, bold shapes and high contrast:
// gold berries and magenta plums are food, pale shards and red meteors are
// death, cyan means shield. The HUD is always on screen: score top-left,
// wave top-centre, lives top-right.

import { CART, FIELD, KIND, PALETTE } from "./config.js";

export const SCREEN_TITLE = "title";
export const SCREEN_PLAY = "play";
export const SCREEN_OVER = "over";
export const SCREEN_PAUSE = "pause";

const STARS = [];
for (let i = 0; i < 90; i += 1) {
  STARS.push({ x: ((i * 173) % 940) + 10, y: ((i * 97) % 520) + 66, r: (i % 3) + 1, tw: i % 7 });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawBackground(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const star of STARS) {
    const alpha = 0.35 + 0.3 * Math.sin(state.time * 1.4 + star.tw);
    ctx.fillStyle = `rgba(210,225,255,${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant rooftops the freight lane runs between.
  ctx.fillStyle = "#0d1430";
  const roofs = [0, 120, 260, 430, 590, 760, 880];
  for (let i = 0; i < roofs.length; i += 1) {
    const w = 130 + ((i * 53) % 70);
    const h = 60 + ((i * 37) % 50);
    ctx.fillRect(roofs[i], FIELD.floorY - h, w, h);
    ctx.fillStyle = "rgba(255,209,102,0.5)";
    for (let wnd = 0; wnd < 3; wnd += 1) {
      ctx.fillRect(roofs[i] + 14 + wnd * 34, FIELD.floorY - h + 16 + (i % 3) * 9, 9, 12);
    }
    ctx.fillStyle = "#0d1430";
  }
  // The lane.
  ctx.fillStyle = PALETTE.lane;
  ctx.fillRect(0, FIELD.floorY, FIELD.width, FIELD.height - FIELD.floorY);
  ctx.fillStyle = PALETTE.rail;
  ctx.fillRect(0, FIELD.floorY, FIELD.width, 4);
  ctx.fillStyle = "rgba(255,209,102,0.35)";
  for (let x = 16; x < FIELD.width; x += 64) ctx.fillRect(x, FIELD.floorY + 22, 34, 5);
}

function drawItem(ctx, item, time) {
  const cx = item.x + item.size / 2;
  const cy = item.y + item.size / 2;
  const pulse = 1 + 0.08 * Math.sin(time * 6 + item.x);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  if (item.kind === KIND.berry) {
    ctx.shadowColor = PALETTE.berry;
    ctx.shadowBlur = 16;
    ctx.fillStyle = PALETTE.berry;
    ctx.beginPath();
    ctx.arc(0, 0, item.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(-4, -5, item.size / 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === KIND.plum) {
    ctx.shadowColor = PALETTE.plum;
    ctx.shadowBlur = 16;
    ctx.fillStyle = PALETTE.plum;
    ctx.beginPath();
    ctx.moveTo(0, item.size / 2);
    ctx.lineTo(item.size / 2, -item.size / 6);
    ctx.lineTo(item.size / 6, -item.size / 2);
    ctx.lineTo(-item.size / 6, -item.size / 2);
    ctx.lineTo(-item.size / 2, -item.size / 6);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffd7f4";
    ctx.fillRect(-2, -item.size / 4, 4, item.size / 2);
  } else if (item.kind === KIND.star) {
    ctx.shadowColor = PALETTE.star;
    ctx.shadowBlur = 18;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    for (let point = 0; point < 5; point += 1) {
      const a = -Math.PI / 2 + (point * Math.PI * 2) / 5;
      const a2 = a + Math.PI / 5;
      ctx.lineTo(Math.cos(a) * item.size * 0.55, Math.sin(a) * item.size * 0.55);
      ctx.lineTo(Math.cos(a2) * item.size * 0.24, Math.sin(a2) * item.size * 0.24);
    }
    ctx.closePath();
    ctx.fill();
  } else if (item.kind === KIND.shard) {
    ctx.fillStyle = PALETTE.shard;
    ctx.beginPath();
    ctx.moveTo(0, item.size / 2);
    ctx.lineTo(item.size / 3, -item.size / 4);
    ctx.lineTo(item.size / 8, -item.size / 2);
    ctx.lineTo(-item.size / 8, -item.size / 2);
    ctx.lineTo(-item.size / 3, -item.size / 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillRect(-2, -item.size / 3, 4, item.size / 2);
  } else {
    ctx.shadowColor = PALETTE.meteor;
    ctx.shadowBlur = 16;
    ctx.fillStyle = PALETTE.meteor;
    ctx.beginPath();
    ctx.arc(0, 0, item.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffb199";
    ctx.beginPath();
    ctx.arc(-5, -6, item.size / 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7a2015";
    ctx.beginPath();
    ctx.arc(7, 6, item.size / 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCart(ctx, state) {
  const x = state.cartX;
  const y = CART.y;
  ctx.save();
  if (state.shield) {
    ctx.strokeStyle = "rgba(125,249,255,0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + CART.width / 2, y + CART.height / 2, 62, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Glow under the lantern.
  const glow = ctx.createRadialGradient(x + CART.width / 2, y + 10, 4, x + CART.width / 2, y + 10, 70);
  glow.addColorStop(0, "rgba(255,190,80,0.5)");
  glow.addColorStop(1, "rgba(255,190,80,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 60, y - 60, CART.width + 120, 130);
  // Wheels and body.
  ctx.fillStyle = "#5b3a1e";
  ctx.beginPath();
  ctx.arc(x + 18, y + CART.height, 9, 0, Math.PI * 2);
  ctx.arc(x + CART.width - 18, y + CART.height, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cartBody;
  roundRect(ctx, x, y + 8, CART.width, 24, 8);
  ctx.fill();
  ctx.fillStyle = "#7a4a16";
  ctx.fillRect(x, y + 24, CART.width, 5);
  // The firefly lantern dome.
  ctx.fillStyle = "#ffe97a";
  ctx.beginPath();
  ctx.arc(x + CART.width / 2, y + 6, 15 + Math.sin(state.time * 7) * 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fffbe0";
  ctx.beginPath();
  ctx.arc(x + CART.width / 2 - 4, y + 2, 5, 0, Math.PI * 2);
  ctx.fill();
  if (state.dashing) {
    ctx.fillStyle = "rgba(125,249,255,0.5)";
    const dir = 1;
    ctx.fillRect(x - dir * 26, y + 14, 22, 6);
    ctx.fillRect(x - dir * 18, y + 24, 14, 5);
  }
  ctx.restore();
}

function drawHud(ctx, state, multiplier) {
  ctx.fillStyle = "rgba(5,8,24,0.72)";
  ctx.fillRect(0, 0, FIELD.width, FIELD.hudHeight);
  ctx.fillStyle = PALETTE.rail;
  ctx.fillRect(0, FIELD.hudHeight - 3, FIELD.width, 3);
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 25px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`SCORE ${state.score}`, 18, 30);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.berry;
  ctx.fillText(`WAVE ${state.wave}`, FIELD.width / 2, 30);
  // Lives as lantern hearts, top-right corner.
  ctx.textAlign = "right";
  ctx.fillStyle = PALETTE.muted;
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.fillText("LIVES", FIELD.width - 118, 30);
  for (let i = 0; i < 3; i += 1) {
    const cx = FIELD.width - 92 + i * 32;
    ctx.fillStyle = i < state.lives ? PALETTE.danger : "rgba(255,84,112,0.22)";
    ctx.beginPath();
    ctx.arc(cx - 6, 24, 7, 0, Math.PI * 2);
    ctx.arc(cx + 6, 24, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 12, 27);
    ctx.lineTo(cx, 44);
    ctx.lineTo(cx + 12, 27);
    ctx.closePath();
    ctx.fill();
  }
  // Combo meter under the HUD.
  if (state.combo >= 2) {
    ctx.textAlign = "left";
    ctx.font = "bold 19px system-ui, sans-serif";
    ctx.fillStyle = multiplier >= 3 ? "#7dff9a" : "#ffe97a";
    ctx.fillText(`COMBO x${multiplier}  (${state.combo} in a row)`, 18, FIELD.hudHeight + 22);
  }
  if (state.shield) {
    ctx.textAlign = "right";
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.star;
    ctx.fillText("SHIELD READY", FIELD.width - 18, FIELD.hudHeight + 22);
  }
}

function panel(ctx, w, h) {
  const x = (FIELD.width - w) / 2;
  const y = (FIELD.height - h) / 2;
  ctx.fillStyle = "rgba(4,6,20,0.78)";
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rail;
  ctx.lineWidth = 2;
  ctx.stroke();
  return { x, y };
}

export function drawGame(ctx, world, screen, best) {
  const state = world.state;
  ctx.save();
  if (state.shake > 0) {
    const mag = state.shake * 18;
    ctx.translate(Math.sin(state.time * 61) * mag, Math.cos(state.time * 53) * mag * 0.6);
  }
  drawBackground(ctx, state);
  for (const item of state.items) drawItem(ctx, item, state.time);
  drawCart(ctx, state);
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.colour;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawHud(ctx, state, world.multiplier());

  if (state.waveBanner > 0 && screen === SCREEN_PLAY) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe97a";
    ctx.font = "bold 44px system-ui, sans-serif";
    ctx.fillText(`WAVE ${state.wave}`, FIELD.width / 2, 170);
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText("The rain falls faster — every catch pays the wave bonus!", FIELD.width / 2, 202);
  }

  if (screen === SCREEN_TITLE) {
    const { y } = panel(ctx, 620, 330);
    ctx.textAlign = "center";
    ctx.fillStyle = PALETTE.berry;
    ctx.font = "bold 54px system-ui, sans-serif";
    ctx.fillText("FIREFLY FREIGHT", FIELD.width / 2, y + 62);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("Race the lantern cart. Catch the falling glow-fruit,", FIELD.width / 2, y + 112);
    ctx.fillText("dodge the frost shards and rust meteors.", FIELD.width / 2, y + 140);
    ctx.fillStyle = PALETTE.plum;
    ctx.font = "bold 19px system-ui, sans-serif";
    ctx.fillText("Chains build your multiplier — dash-catches pay double,", FIELD.width / 2, y + 178);
    ctx.fillText("and grazing a shard pays a GRAZE bonus. Risk pays!", FIELD.width / 2, y + 204);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Move: Arrows / A D / Mouse    Dash: Shift or Space    Pause: P", FIELD.width / 2, y + 248);
    ctx.fillStyle = PALETTE.good;
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText("Press ENTER or click to start", FIELD.width / 2, y + 292);
    if (best > 0) {
      ctx.fillStyle = PALETTE.ink;
      ctx.font = "17px system-ui, sans-serif";
      ctx.fillText(`Best score so far: ${best}`, FIELD.width / 2, y + 322 - 6);
    }
  }

  if (screen === SCREEN_PAUSE) {
    const { y } = panel(ctx, 380, 150);
    ctx.textAlign = "center";
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "bold 36px system-ui, sans-serif";
    ctx.fillText("PAUSED", FIELD.width / 2, y + 58);
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText("Press P to keep racing", FIELD.width / 2, y + 102);
  }

  if (screen === SCREEN_OVER) {
    const { y } = panel(ctx, 560, 330);
    ctx.textAlign = "center";
    ctx.fillStyle = PALETTE.danger;
    ctx.font = "bold 52px system-ui, sans-serif";
    ctx.fillText("GAME OVER", FIELD.width / 2, y + 64);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillText(`FINAL SCORE  ${state.score}`, FIELD.width / 2, y + 122);
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.berry;
    ctx.fillText(`Reached WAVE ${state.wave}   •   Best score ${Math.max(best, state.score)}`, FIELD.width / 2, y + 162);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = "19px system-ui, sans-serif";
    ctx.fillText(`Catches ${state.catches}   •   Best combo ${state.bestCombo}   •   Grazes ${state.grazes}`, FIELD.width / 2, y + 200);
    ctx.fillStyle = PALETTE.good;
    ctx.font = "bold 23px system-ui, sans-serif";
    ctx.fillText("Press ENTER or click — instant restart", FIELD.width / 2, y + 262);
  }
}
