# Turkey's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/oraybora-source/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/oraybora-source/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

One turkey. One farmer. One thousand metres to freedom.

Tom the Turkey is about to become Thanksgiving dinner. Run him from the
farmyard to the kitchen — 1000 metres — before Farmer Bram catches him.

## How to play

- **Move / dodge:** Left / Right arrows or A / D
- **Jump:** Up arrow, W, or Space
- **Slide:** Down arrow or S (hold) — duck under hanging racks
- **Hide:** H, near a haystack or a pantry cupboard — Bram loses your trail
  and starts searching, checking hiding spots one by one
- **Sprint:** Shift (drains stamina, refills while you walk)
- **Mouse:** click START RUN, RUN AGAIN, or TRY AGAIN

## Rules

- **Score** = distance (m) + 25 per Corn Cob + 50 per near-miss.
- **Lives:** 3 hearts. A knife or an oven costs one life; Bram catching you
  costs one life and throws you back 30 m.
- **Win (ESCAPED):** reach the Freedom Gate at 1000 m.
- **Lose (CAUGHT):** run out of lives.
- Bram chases when he sees you, searches your last seen spot when you hide,
  and corners you when you are trapped. He sprints in 4-second bursts with
  2-second rests, and runs 15% faster in the kitchen. Hiding in one spot for
  more than 8 seconds always gets you found.
- Every run uses a fresh random seed: hazard, corn, and hiding-spot layouts
  differ each time. Your Best Escape is remembered on this browser.

## Running it

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no network, no build step. For local play:

```
node serve.ts
```

then open http://localhost:8080.

## Screenshots

Deterministic staging for screenshots (used by `shots.json`):

- `?shot=title` — title screen
- `?shot=run` — mid-run in the kitchen (640 m, score 790, 2 lives)
- `?shot=escaped` — ESCAPED (1000 m, score 1250, 2 lives)
- `?shot=caught` — CAUGHT (512 m, score 562, 0 lives)

Add `&seed=N` to replay a shot from an exact seed.
