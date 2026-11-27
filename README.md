# Gobble Dash — The Great Thanksgiving Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=badge&utm_campaign=turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/Diamondpeter/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=badge&utm_campaign=turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Diamondpeter/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=badge&utm_campaign=turkey-run-game-01)

A turkey is on the run from becoming Thanksgiving dinner. **Gobble Dash** is a
side-scrolling farm escape game that runs in a desktop browser from static
files — no network, no build step, no libraries.

## The story

It is Thanksgiving morning. The farmer is sharpening the carving knife, the
oven is already hot, and one turkey has decided: not today. Sprint across the
farm, leap the fences, duck the swinging knives, hurdle the glowing ovens and
grab every corn cob on the way to freedom — 1,000 yards to the far fence,
where the wild turkeys wait.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080).

| Key | Action |
| --- | --- |
| `Space` / `↑` / `W` / click / tap | Jump |
| `↓` / `S` | Slide under flying knives |
| `P` | Pause |
| `M` | Mute / unmute sound |
| `Enter` | Start / restart |

- **Jump** fences, hay bales and ovens. **Slide** under knives flying at head height.
- **Corn** is +10, a rare **golden drumstick** is +50. Every cleared obstacle is +5.
- The **farmer chases you from behind** — every stumble lets him gain ground.
  Lose all 3 lives, or let him catch you, and it is dinner time.
- Reach **1,000 yards** and the turkey escapes to freedom.

## What is inside

- `main.ts` — the entrypoint: hands in `game/` and `screenshots/` and writes
  the judge's `dossier.json` (Node 22, standard library only).
- `game/` — the playable game as static files: `index.html` plus ES modules
  under `game/src/` (world rules, renderer, input, synthesized sound, the
  screenshot autopilot). No libraries, no network requests.
- `screenshots/` — four real renders of the game's own code: title, mid-run,
  escaped and caught.
- `vendor/makefun-game.ts` — make.fun's game library, copied from the kit
  unchanged.

Built as an entry for the
[make.fun turkey escape game bounty](https://make.fun/bounty/turkey-run-game-01).
