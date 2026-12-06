# Deepfox

A deep digging game. A fox pilot drills through four alien planets, sells ore, upgrades the pod, wakes the boss at each core, then falls into The Hollow, which has no bottom.

## Run

Double click `Deepfox.cmd`. It starts a local server on port 5270 and opens the game in the browser. Node.js is needed. The save lives in the browser. Settings can copy or load it.

## Rules

- Out of fuel or hull: all cargo stays in a wreck. Touch it to recover everything. Losing another load replaces it. Money and upgrades are kept.
- The pad sells, refuels and repairs for free. Lit beacons link to the base both ways.
- Hold up to fly. The jetpack is slow until upgraded, and the light shrinks with depth until the scanner is upgraded.
- Nine upgrades, four levels per planet. Drill speed and climate shield set how deep is practical.
- Stardust buys permanent perks. After the fourth boss, a new voyage restarts the planets with tougher ground and richer ore.

## From the second planet

Robots, modules, outposts, keys and vaults, buried chests, treasure maps, fossils, lost miners, shrines, traders, elites, mimics, Glints, meteors, ore fever. The Guide tab in the game explains each one.

## Files

- `src/data.js` numbers and content, `src/world.js` map generation, `src/engine.js` play simulation, `src/meta.js` economy, `src/content.js` and `src/systems.js` everything added in 1.1. None of these use the page.
- `src/render.js` drawing, `src/ui.js` screens, `src/tutorial.js` tutorial and guide, `src/main.js` input and loop, `src/audio.js` sound, `src/i18n.js` English and French.
- `tools/sim.js` balance bot: `node app/tools/sim.js runs=3 hours=6`. The bot sometimes gets lost in its own tunnels; read only the runs that end with GAME WON.
