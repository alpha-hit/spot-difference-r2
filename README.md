# spot-difference-r2

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/alpha-hit/spot-difference-r2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/alpha-hit/spot-difference-r2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Postcards** — a spot-the-difference game with **6 bright postcard scenes
and 42 differences** to find. Every picture is drawn in canvas code (no
external assets), the first postcard is playable the moment the page opens,
and the whole game runs offline from static files.

## The postcards

1. **Sunny Bakery Lane** — sunglasses on the sun, a window cat, a repainted bicycle
2. **Harbour at Noon** — lighthouse stripes, a yellow sail, a crab with a bucket
3. **Orchard Market** — a wizard-hat scarecrow, apples-or-pears, a grinning pumpkin
4. **Coral Reef Lagoon** — a turtle, a purple fish school, a treasure chest
5. **Snowy Village Evening** — heart-shaped chimney smoke, a hatted snowman
6. **Balloon Oasis** — polka-dot balloons, a sombrero cactus, a duck-or-frog pond

Each scene hides exactly **7 differences**, drawn from the same code as its
twin, so every difference is fair: big enough to click, sneaky enough to hunt.

## How it plays

- Two near-identical pictures side by side; click **either** one where the twins disagree.
- Found differences burst into a gold ring with a check on **both** pictures,
  the big counter shows `3/7 found — 4 still hiding`, and a caption names what changed.
- **Hold to blink-compare** (button or `B`): the twin flickers back to the
  original so changes jump out.
- **Zoom lens** (`Z`): both pictures magnify and pan together under your mouse.
- 3 hints per postcard (a pulsing pink ring), gentle wrong clicks with no time
  penalty, a relaxed count-up timer, score, 1–3 stars per postcard, and
  progress saved on the device.
- Synthesized WebAudio pops (mutable), full keyboard play (arrows + Enter,
  `H` hint, hold `B` blink, `Z` zoom, `N` next), responsive layout.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or simply open `game/index.html` in a desktop browser — it needs no network
and no build. `node main.ts` writes the make.fun dossier (with
`MAKEFUN_OUTPUT_DIR=out` outside the grader).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
