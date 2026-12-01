# LocalizeQuest

A browser roguelike where every language/localization choice you make — which words to translate, which to keep, which to mistranslate — reshapes the economy, puzzles, and rewards of the run.

## How to run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173). Use arrow keys / WASD to move, `1`–`4` to pick a translation strategy in encounter modals, and the language selector to switch between en / es / fr / ja / zh.

## How to test

```bash
npm test
```

Runs the full Vitest suite (core logic: engine, encounters, puzzles, shop, history, i18n, CLI, plugin manifest). `npm run build` type-checks and builds the browser bundle; `npm run cli` plays a scripted run headlessly and prints the composite score.

## How to wrap the core as a plugin

The game logic lives in `packages/core` as a pure TypeScript module with no DOM dependency. Import it from any host that can load ES modules (a Discord bot, a VS Code extension, another roguelike engine):

```ts
import { plugin } from './packages/core/src/index.ts';

// or, once built/published:
// import { plugin } from 'localizequest-core';

let state = plugin.init('en');                 // fresh run
state = plugin.onTurn(state, 'right');          // advance one turn
state = plugin.onTranslate(state, 'sign-welcome', 'poetic'); // apply a translation choice
```

The manifest (`packages/core/src/plugin.ts`) exposes:

- `name` / `version` — identity of the plugin
- `init(language?)` — create a fresh `GameState`
- `onTurn(state, dir)` — advance one turn via the engine
- `onTranslate(state, encounterId, strategy)` — apply a translation choice

Everything else is also exported from the core index: `createGame`, `move`, `applyTranslation`, `verifyPuzzle`, `shopEligibility`, `buyItem`, `floorClearBonus`, `summarizeRun`, `scoreRun`, `loadHistory`/`saveRun`, `t` (i18n), and the `GameState` types.

## Project layout

- `packages/core/src` — DOM-free game logic (state, engine, i18n, encounters, puzzles, shop, history, CLI, plugin manifest)
- `src/` — thin browser shell (Vite + vanilla TS): canvas/DOM rendering, keyboard input, localStorage history
- `index.html`, `vite.config.ts`, `tsconfig.json` — build config

## Features

- Turn-based grid roguelike: 5 floors, shrines, shops, exits
- Translation encounters: literal / idiomatic / poetic / machine strategies with gold, quality and relic effects
- Localization puzzles: inscription-matching rooms requiring the right register
- Economy shaped by localization: literal is cheap but weak; idiomatic/poetic cost more but unlock hidden rewards
- Shop with quality/consistency-gated relics and floor-clear bonuses
- Run history and translation-quality scoring persisted via localStorage
- Headless CLI runner (`npm run cli`) for scripted runs
- Pluggable localization packs (en, es, fr, ja, zh) with English fallback
