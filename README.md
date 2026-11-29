# Gobble Dash: The Great Turkey Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/TonyWanders/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/TonyWanders/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete, original turkey escape game for the make.fun bounty
"Make the best turkey escape game" (turkey-run-game-01, $250).

Thanksgiving is tomorrow. Farmer Bram has the oven hot and the carving knife
sharp. Play Pip the turkey: run from the farmyard, through the barn, into the
kitchen, and reach the woods 1400m away before the farmer catches you.

## How to play

- SPACE, UP, W or CLICK: jump
- DOWN or S: duck under the low flying knives
- RIGHT or D: sprint (pull away from the farmer)
- LEFT or A: slow down
- P: pause, M: mute, R or ENTER: run again after the end screen

Dodge fences, hay bales and puddles. Jump the knives that skim the ground,
duck under the ones that fly at head height, and jump the kitchen oven when
its flames are up. Grab corn for points, golden corn for more, and a lucky
feather restores a life. You have 3 lives. Trip, get cut or get singed and the
farmer gains on you; if he reaches you, you are Thanksgiving dinner.

## Stages

1. The Farmyard (0-450m)
2. The Barn (450-950m)
3. The Kitchen (950-1400m)

Each stage runs faster and throws more at you. Reaching 1400m means escape.

## Run it

No build step, no network request. Serve `game/` with any static server:

```
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or open `game/index.html`
through a static server of your choice.

## Screenshots

`?shot=start` shows the title screen, `?shot=play` a farmyard run,
`?shot=kitchen` a kitchen run, `?shot=end` the escaped end screen. Each is
staged by playing the real rules forward with an autopilot, so every frame is
a real render of the game. The files in `screenshots/` were taken that way in
a desktop browser.

## Files

- `main.ts` (Node 22): copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts`: the kit's library, unchanged.
- `game/index.html`: the page that loads the game.
- `game/src/config.js`: tuning numbers (speeds, stages, scoring).
- `game/src/random.js`: seeded random generator.
- `game/src/input.js`: keyboard and mouse state.
- `game/src/audio.js`: synthesized WebAudio sounds, no audio files.
- `game/src/world.js`: game state, rules, farmer chase, hazards, scoring.
- `game/src/render.js`: all canvas drawing, turkey, farmer, farm, kitchen, HUD.
- `game/src/shots.js`: staged screenshot scenes.
- `game/src/main.js`: game loop, menus, pause and mute.

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT. See LICENSE.
