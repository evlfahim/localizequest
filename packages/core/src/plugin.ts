/**
 * Plugin manifest for LocalizeQuest core.
 * Pure TypeScript, no DOM. Hosts (Discord bots, VS Code extensions, other
 * roguelike engines) can import this module and register the manifest.
 */
import type { GameState, LanguageCode, TranslationStrategy } from './state.ts';
import { createGame } from './state.ts';
import { move, type Direction } from './engine.ts';
import { applyTranslation } from './encounters.ts';

export interface LocalizeQuestPlugin {
  name: string;
  version: string;
  /** Initialize a fresh run. */
  init(language?: LanguageCode): GameState;
  /** Advance one turn (move the player). */
  onTurn(state: GameState, dir: Direction): GameState;
  /** Apply a translation choice to the run. */
  onTranslate(state: GameState, encounterId: string, strategy: TranslationStrategy): GameState;
}

export const plugin: LocalizeQuestPlugin = {
  name: 'localizequest',
  version: '0.1.0',
  init(language: LanguageCode = 'en'): GameState {
    return createGame(language);
  },
  onTurn(state: GameState, dir: Direction): GameState {
    return move(state, dir);
  },
  onTranslate(state: GameState, encounterId: string, strategy: TranslationStrategy): GameState {
    return applyTranslation(state, encounterId, strategy).state;
  },
};
