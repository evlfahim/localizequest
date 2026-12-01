/**
 * Headless CLI runner: plays a scripted run and prints the score.
 * Pure TypeScript, no DOM. Run with: npm run cli
 */
import { createGame, MAX_FLOOR } from './state.ts';
import { move } from './engine.ts';
import { encountersForFloor, applyTranslation } from './encounters.ts';
import { puzzlesForFloor, verifyPuzzle } from './puzzles.ts';
import { SHOP_ITEMS, shopEligibility, buyItem, floorClearBonus } from './shop.ts';
import { summarizeRun, createMemoryStorage, saveRun } from './history.ts';
import type { GameState, TranslationStrategy } from './state.ts';

const STRATEGIES: TranslationStrategy[] = ['poetic', 'idiomatic', 'literal', 'machine'];

function walkToExit(state: GameState): GameState {
  // deterministic scripted walk: head right, then down, until exit reached
  let guard = 0;
  while (!state.over && guard++ < 200) {
    const { x, y } = state.player;
    const exitX = state.floor.width - 2;
    const exitY = state.floor.height - 2;
    if (x < exitX) state = move(state, 'right');
    else if (y < exitY) state = move(state, 'down');
    else break;
  }
  return state;
}

export function playScriptedRun(language: 'en' | 'es' | 'fr' | 'ja' | 'zh' = 'en'): GameState {
  let state = createGame(language);
  let floorIndex = 1;
  while (!state.over && floorIndex <= MAX_FLOOR) {
    // encounters for this floor
    for (const enc of encountersForFloor(floorIndex)) {
      const strategy = STRATEGIES[(floorIndex - 1) % STRATEGIES.length];
      state = applyTranslation(state, enc.id, strategy).state;
    }
    // puzzles for this floor
    for (const puzzle of puzzlesForFloor(floorIndex)) {
      state = verifyPuzzle(state, puzzle.id, puzzle.requiredStrategy).state;
    }
    // shop: buy first eligible item
    for (const item of SHOP_ITEMS) {
      if (shopEligibility(state, item.id).eligible) {
        state = buyItem(state, item.id).state;
        break;
      }
    }
    // walk to exit (floor-clear bonus applied on exit)
    const before = state.floor.index;
    state = walkToExit(state);
    if (state.floor.index !== before) {
      state = floorClearBonus(state).state;
    }
    floorIndex = state.floor.index;
  }
  return state;
}

export function main(): void {
  const lang = (process.argv[2] as 'en' | 'es' | 'fr' | 'ja' | 'zh') || 'en';
  const state = playScriptedRun(lang);
  const record = summarizeRun(state);
  const storage = createMemoryStorage();
  saveRun(storage, record);
  console.log('=== LocalizeQuest scripted run ===');
  console.log(`language:      ${record.language}`);
  console.log(`outcome:       ${record.outcome}`);
  console.log(`floors cleared:${record.floorsCleared}`);
  console.log(`turns:         ${record.turns}`);
  console.log(`translations:  ${record.translations}`);
  console.log(`quality:       ${record.quality.toFixed(3)}`);
  console.log(`consistency:   ${record.consistency.toFixed(3)}`);
  console.log(`relics:        ${record.relics}`);
  console.log(`gold:          ${record.gold}`);
  console.log(`score:         ${record.score}`);
}

const isMain = process.argv[1] && import.meta.url === `file://${process.argv[1]}`;
if (isMain) main();
