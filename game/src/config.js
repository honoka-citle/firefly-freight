// Firefly Freight — shared tuning numbers. Every other module reads its
// sizes, speeds and scoring from here so the game's balance lives in one place.

export const FIELD = { width: 960, height: 640, hudHeight: 58, floorY: 596 };

export const CART = {
  width: 92,
  height: 34,
  y: 548,
  speed: 560,
  dashSpeed: 1180,
  dashSeconds: 0.16,
  dashCooldown: 0.9,
};

export const STEP = 1 / 120;

export const WAVE_SECONDS = 18;

export const SCORE = {
  berry: 30,
  plum: 50,
  star: 20,
  graze: 10,
  waveClear: 100,
};

export const KIND = {
  berry: "berry",
  plum: "plum",
  star: "star",
  shard: "shard",
  meteor: "meteor",
};

export const PALETTE = {
  skyTop: "#0b1030",
  skyBottom: "#1d2b5c",
  lane: "#141c3f",
  rail: "#ffd166",
  berry: "#ffd94d",
  plum: "#ff5fd2",
  star: "#7df9ff",
  shard: "#aee9ff",
  meteor: "#ff6b57",
  cartBody: "#ffb347",
  ink: "#f4f7ff",
  muted: "#9fb4dd",
  danger: "#ff5470",
  good: "#7dff9a",
};
