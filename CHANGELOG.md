# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-01

### Added
- Turn-based grid roguelike core (pure TypeScript, no DOM): player, floors, gold, relics, HP
- Engine: turn loop and movement with unit tests
- Localization pack loader: JSON packs for en / es / fr / ja / zh with English fallback
- Translation encounters: literal / idiomatic / poetic / machine strategies with economy and reward effects
- Localization puzzles: inscription-matching rooms verified against the chosen register
- Shop with quality/consistency-gated relics (Ink of Fidelity, Scroll of Fluency, Crown of the Poet) and floor-clear bonuses
- Run history and translation-quality scoring (`scoreRun`, `summarizeRun`) persisted via localStorage
- Browser UI shell (Vite + vanilla TS): grid rendering, HUD, encounter/puzzle/shop modals, language selector, run history panel
- Headless CLI runner (`npm run cli`) that plays a scripted run and prints the composite score
- Plugin manifest (`packages/core/src/plugin.ts`): `init` / `onTurn` / `onTranslate` for host embedding
