// A tiny seeded random generator (mulberry32) so a given seed always plays
// out the same way — that is what makes the screenshot scenes reproducible.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomBetween(nextRandom, low, high) {
  return low + nextRandom() * (high - low);
}

export function randomPick(nextRandom, list) {
  return list[Math.floor(nextRandom() * list.length) % list.length];
}
