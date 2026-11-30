# Saltwind Ledger — a pirate game

[![make.fun · best-pirate-game-20261130-1000](https://make.fun/badge/best-pirate-game-20261130-1000.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)
[![rank](https://make.fun/badge/best-pirate-game-20261130-1000/slarkand/saltwind-ledger/rank.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)
[![reward](https://make.fun/badge/best-pirate-game-20261130-1000/slarkand/saltwind-ledger/reward.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)

Sail the charted sea in your galleon, the **Saltwind Ledger**. Trade spice,
rum and silk between three ports, mind the wind — it decides how fast you
sail — and mind the sloops on the horizon: they will try to take your cargo
and your hull.

## How to play

- **A / D** or **← / →** — steer
- **W / S** or **↑ / ↓** — raise / lower sails (Furled, Slow, Half, Full)
- **Q** — fire the port broadside · **E** — fire the starboard broadside
- **Space** — fire both broadsides at once
- **E** — dock and trade when slow beside a port
- **H** — hire crew at a port (10 gold each)
- **M** — mute · **R** — sail again after your ship goes down

## The sea

- **Wind** veers and freshens over time. Sailing before it is fast; sailing
  into it is slow (in irons). The wind compass in the crew panel shows
  where it blows from.
- **Cargo** earns gold but weighs the ship down: every unit costs speed.
  Each port buys one good dear and sells another cheap — buy low, sell high.
- **Crew** costs wages every 45 seconds, but a full crew reloads the guns
  faster. No gold for wages and sailors desert.
- **Storms** roll in without warning: full wind, rain, and poor visibility.
- **Enemy sloops** appear on the horizon, close to cannon range and fire
  when your hull crosses their arc. Sink one for gold and score.

## Running it

Open `game/index.html` in desktop Chrome, or serve the `game/` folder
with any static server (`node serve.ts` serves it at
http://localhost:8080). No network, no build step, no assets to fetch:
every sound is synthesized with WebAudio.

Screenshots are real renders of the game's own code, taken with
`?shot=1..4` for the four fixed moments (title, broadside battle,
trading at Saltwind Port, storm chase).

## Layout

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `buildDossier`.
- `game/index.html` — the page; `game/src/` holds one file per job:
  `config`, `random`, `world`, `ships`, `cannons`, `input`, `audio`,
  `render`, `shots`, `main`.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
