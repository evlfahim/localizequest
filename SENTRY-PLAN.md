# LocalizeQuest

> A browser roguelike where every language/localization choice you make — which words to translate, which to keep, which to mistranslate — reshapes the economy, puzzles, and rewards of the run.

Task: LocalizeQuest: browser roguelike where language/localization choices shape economy, puzzles and rewards, better than generic roguelikes by making translation the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Delver-web: ships a static Chinese localization but translation is a one-time asset, not a gameplay mechanic — in LocalizeQuest each translation decision is a playable action with real consequences
- Generic roguelikes: language/localization is cosmetic; here it drives gold, relics, and puzzle solutions
- Delver-web's toolchain: translations are baked into data files at build time; LocalizeQuest keeps translations as live, editable game state with a hot-reloadable localization pipeline

## Features
- Turn-based grid roguelike with dungeon floors, enemies, loot and a shop
- Translation mechanic: encounters present text (signs, shrines, enemy speech) where the player picks a translation strategy (literal, idiomatic, poetic, machine-mistranslation)
- Economy shaped by localization: literal translations cost less gold but grant weaker relics; idiomatic/poetic choices cost more but unlock hidden rewards
- Localization puzzles: rooms require matching translated text to context (e.g., a shrine whose inscription must be read in the right register)
- Rewards: relics and floor-clear bonuses scale with translation quality and consistency
- Multiple languages (en, es, fr, ja, zh) with a pluggable localization pack system
- Run history and translation-quality score per run
- Headless core (pure TypeScript, no DOM) so the game logic can be tested and wrapped as a plugin

## Stack
TypeScript + Vite + Vitest (plain web, no paid services); core logic in a DOM-free package, UI as a thin canvas/DOM shell

## Becoming a plugin
Core logic lives in packages/core (pure TypeScript, no DOM); the browser UI is a thin shell over it. To wrap as a plugin, expose core via a plugin manifest (name, init(game), onTurn, onTranslate) and load it from any host that can import the ES module — e.g., a Discord bot, a VS Code extension, or another roguelike engine.

## Steps
- [x] 1. Scaffold project: npm init, install typescript, vite, vitest; add tsconfig.json and package.json scripts (dev, build, test)
- [x] 2. Write core types and a minimal game state (player, floor, gold, relics) in packages/core/src/state.ts
- [x] 3. Implement turn loop and movement in packages/core/src/engine.ts with unit tests (vitest)
- [x] 4. Add localization pack loader: load languages from packages/core/src/i18n/ (JSON packs), with a fallback to English
- [x] 5. Implement translation encounters: present a text snippet and 3-4 translation strategies; apply economy/reward effects per choice
- [ ] 6. Add localization puzzles: rooms with inscription-matching tasks; verify against the chosen register
- [ ] 7. Add shop and relic rewards tied to translation quality and consistency
- [ ] 8. Build the browser UI shell (Vite + vanilla TS) rendering the core state; wire keyboard input to engine actions
- [ ] 9. Add run-history and translation-quality scoring; persist via localStorage
- [ ] 10. Add a headless CLI runner (node) that plays a scripted run and prints the score
- [ ] 11. Write README with how to run locally (npm run dev), how to test (npm test), and how to wrap the core as a plugin (import packages/core, register plugin manifest)
