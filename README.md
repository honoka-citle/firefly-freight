# Firefly Freight

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/honoka-citle/firefly-freight/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/honoka-citle/firefly-freight/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Firefly Freight** is a complete, original arcade game that plays offline
in a desktop browser from its own static files. You race a lantern cart
along a rooftop lane at night, catching the glow-fruit that rains from the
sky while frost shards and rust meteors rain with it.

One rule, learned in ten seconds — be under the fruit, never under a
shard — and a scoring system that pays for risk:

- **Catches build a combo** — every five catches in a row raise your
  multiplier, up to x5. Drop a fruit and the combo is gone.
- **Dash-catches pay double** — dash (Shift / Space) into a catch and it
  counts twice, if you dare to move that fast under a falling sky.
- **Grazes pay too** — let a shard slip past within a whisker of the cart
  and you bank a GRAZE bonus instead of playing it safe.
- **Shield stars** — a rare cyan star grants a shield that blocks one hit.
- **Waves escalate** — every 18 seconds the wave number climbs, the rain
  falls faster and thicker, and clearing a wave banks a bonus.
- **Three lives**, counted as hearts in the top-right corner, a score at
  the top, the wave at the top-centre, and a game-over screen that shows
  your final score, wave reached, catches, best combo and grazes.
  Restart is instant: Enter or click and you are racing again.

This repository is an entry to the [make.fun](https://make.fun) bounty
[Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000).

## Play it

    node serve.ts
    # then open http://localhost:8080 in a desktop browser

No build step, no dependencies and no network: `game/index.html` and the
ES modules under `game/src/` are the whole game. Node 22 or later runs the
helper server and the hand-in program. Sound effects are synthesised with
WebAudio — there are no audio files.

## Controls

- Arrow keys / A D / mouse — steer the lantern cart
- Shift / Space — dash (dash-catches pay double)
- P — pause
- Enter / click — start, and restart instantly after game over

## How it is built

- `game/src/config.js` — every size, speed and score in one place
- `game/src/world.js` — the simulation: spawning, catches, grazes, combo,
  shield, waves, particles
- `game/src/render.js` — all canvas drawing, HUD and screens
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised sound effects
- `game/src/random.js` — the seeded generator that makes runs reproducible
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=`)
- `game/src/main.js` — the loop that wires it together

## Hand in

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output folder and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library, exactly as the bounty kit
prescribes.
