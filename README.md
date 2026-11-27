[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/prellxz-gm/turkey-run-game-01-c/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/prellxz-gm/turkey-run-game-01-c/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# The Great Gobble Escape

A two-genre turkey escape game: sneak through the farmyard in top-down
stealth, slip through the kitchen past a glowing oven and a patrolling
carving knife, then sprint for the woods in a side-view chase with the farmer
right on your tail.

## How it plays

- **Phase 1 — Farmyard stealth (top-down):** move with WASD / arrow keys or
  click-to-move. The farmer patrols with a visible red vision cone — get
  seen and he chases ("!"); break line of sight and he searches the last
  spot he saw you ("?") before resuming patrol. Haystacks and bushes hide
  you. Sprint with Shift (stamina bar). Drop a corn decoy with C to lure
  him away. Collect 3 golden corn to unlock the kitchen gate.
- **Phase 2 — Kitchen (top-down):** the oven is a glowing hot zone that
  drains a life if you linger, and a carving knife patrols the middle of
  the room. Reach the back door.
- **Phase 3 — The Great Escape Run (side-view chase):** out the back door,
  the turkey auto-runs for the woods with the farmer big and close behind.
  Jump (Space / Up / click) over fences, hay bales and puddles; duck (Down)
  under washing lines. Every stumble lets the farmer gain. Reach the woods
  and Thanksgiving is safe... for now.

3 lives, score for corn and distance, best score saved locally, pause on
`P` or tab blur, restart with `R` or a click. All art is hand-drawn on
canvas and all sound is synthesized WebAudio — no files, no network.

## Run it

```sh
# Serve game/ with any static server, then open it in a desktop browser.
# Example with Node:
npx serve game
# or: python3 -m http.server --directory game 8000
```

Open `game/index.html` via the server and press Space or click to start.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

## Bounty

Built for the make.fun bounty [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01).

---

Made for [make.fun](https://make.fun/bounty/turkey-run-game-01) — play it via my referral: https://make.fun/?ref=jyrqfb5w
