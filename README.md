[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/PrivatePope/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/PrivatePope/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble Run — A Turkey Escape Game

Thanksgiving is coming, the farmer wants dinner, and **you are the dinner**. Run!

Gobble Run is a complete, original 2D canvas turkey escape game for the
[make.fun turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01).
You play a plucky turkey escaping becoming Thanksgiving dinner: outrun the
farmer across the farmyard, hide in the hay bales in the barn, and survive
the kitchen — its glowing oven and a storm of carving knives — to freedom.

## How to play

| Key | Action |
| --- | --- |
| Arrows / WASD | Waddle and move |
| Space | Jump |
| Shift | Sprint (drains stamina) |
| H | Hide in a nearby hay bale |
| P | Pause |
| M | Mute |
| R | Run again after the end screen |

Mouse: click to start, or click to run again. Grab corn for +25 points,
dodge falling and thrown carving knives, and don't stand in front of a lit
oven. Three stages — farmyard, barn, kitchen — each harder than the last.
The farmer patrols, gets suspicious, chases, searches where he last saw
you, and corners you if he gets close. Lose all 3 lives and you're caught;
reach the end of the kitchen and you're free.

## Run it

No build step, no network: every file is static and local.

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080 in desktop Chrome
```

Screenshot states (deterministic poses for the dossier):

- `?shot=start` — title screen
- `?shot=play` — mid-run in the farmyard, farmer chasing
- `?shot=kitchen` — the kitchen stage, oven and knives
- `?shot=end` — the escaped end screen

## How it scores

An AI judge compares games two at a time by their screenshots and a short
source outline. Rank is win rate; the top 20 entries share $250.

## Files

- `game/` — the game: `index.html` plus one module per job
  (`config.js`, `input.js`, `audio.js`, `world.js`, `turkey.js`,
  `farmer.js`, `hazards.js`, `render.js`, `main.js`). Sounds are WebAudio
  beeps and chirps; all art is drawn on canvas.
- `screenshots/` — 4 real renders of the game in a browser.
- `main.ts` — copies `game/` and `screenshots/` to `/output` (or
  `$MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json`.
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the kit.

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run it twice: both runs write identical bytes.

## License

MIT — see [LICENSE](LICENSE).
