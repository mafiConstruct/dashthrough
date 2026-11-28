# DASHTHROUGH

A tiny arcade survival game for the browser. Horned drifters home in on you. Dash THROUGH them to destroy them. One hit and you are caught.

## Controls
- Arrows / WASD: move
- SPACE / Z: dash (45 px in 0.15 s, invulnerable while dashing, 0.9 s recharge; the lamp on the robot's antenna is lit when the dash is ready)
- P: pause, M: mute, R: restart

## Rules
- Score = seconds survived + 5 per kill (+5 more for a streaker).
- From 20 s, fast orange streakers appear. A box and a line show where each one will go for 0.7 s before it moves.
- The pace goes up at 20 s and 45 s.
- Best score is stored in your browser (localStorage). No network, no accounts, no data leaves the page.

## Play
Play online: https://maficonstruct.github.io/dashthrough/ (GitHub Pages, built from this repo by the workflow in `.github/workflows/pages.yml`). The itch.io page is linked from the profile https://maficonstruct.itch.io/ .
Locally: `npm install && npm run build`, then serve this folder with any static server and open `index.html`.

## Build
`npm install && npm run build` bundles `main.js` and `sim.js` with Phaser 4.2.1 into `dash.js`. `sim.js` is the deterministic game logic (fixed 60 Hz step, seeded RNG; `?seed=N` in the URL picks the seed).

## Status (v0.1.0)
First public build. Checked in headless Chrome only: title, play, real key input, death screen, restart, pause, mute state, best-score storage. Not checked: how the sound feels (synthesized with WebAudio, nobody has listened to it), play by real people, frame pacing on real hardware, other browsers, touch, gamepad. Difficulty values are first guesses.

## Credits and licenses
Code and art: mafiConstruct, MIT License (see LICENSE). All sprites are drawn in code. Sound is synthesized in the browser. Built with [Phaser](https://github.com/phaserjs/phaser) 4.2.1 (MIT, see THIRD_PARTY_LICENSES_PHASER.md).
