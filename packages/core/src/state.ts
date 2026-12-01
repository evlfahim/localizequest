/**
 * Core types and minimal game state for LocalizeQuest.
 * Pure TypeScript, no DOM.
 */

export type LanguageCode = 'en' | 'es' | 'fr' | 'ja' | 'zh';

export type TranslationStrategy = 'literal' | 'idiomatic' | 'poetic' | 'machine';

export interface Player {
  name: string;
  hp: number;
  maxHp: number;
  gold: number;
  x: number;
  y: number;
}

export interface Relic {
  id: string;
  name: string;
  description: string;
  /** quality tier of the translation that granted it */
  tier: 'weak' | 'standard' | 'strong';
}

export interface Floor {
  index: number;
  width: number;
  height: number;
  /** tiles: 0 = floor, 1 = wall, 2 = shrine, 3 = shop, 4 = exit */
  tiles: number[][];
}

export interface RunStats {
  turns: number;
  translations: number;
  qualitySum: number;
  relicsFound: number;
  /** per-translation quality scores, in order */
  qualityHistory: number[];
}

export interface GameState {
  player: Player;
  floor: Floor;
  relics: Relic[];
  language: LanguageCode;
  stats: RunStats;
  /** true when the run ends (death or final floor cleared) */
  over: boolean;
  outcome: 'ongoing' | 'dead' | 'victory';
}

export const MAX_FLOOR = 5;

export function createPlayer(name = 'Wanderer'): Player {
  return { name, hp: 20, maxHp: 20, gold: 0, x: 1, y: 1 };
}

export function createFloor(index: number, width = 12, height = 10): Floor {
  const tiles: number[][] = [];
  for (let y = 0; y < height; y++) {
    const row: number[] = [];
    for (let x = 0; x < width; x++) {
      const border = x === 0 || y === 0 || x === width - 1 || y === height - 1;
      row.push(border ? 1 : 0);
    }
    tiles.push(row);
  }
  // shrine, shop, exit markers
  tiles[Math.floor(height / 2)][Math.floor(width / 2)] = 2;
  tiles[height - 2][width - 2] = 4;
  tiles[2][width - 3] = 3;
  return { index, width, height, tiles };
}

export function createGame(language: LanguageCode = 'en'): GameState {
  return {
    player: createPlayer(),
    floor: createFloor(1),
    relics: [],
    language,
    stats: { turns: 0, translations: 0, qualitySum: 0, relicsFound: 0, qualityHistory: [] },
    over: false,
    outcome: 'ongoing',
  };
}

export function addRelic(state: GameState, relic: Relic): GameState {
  if (state.relics.some((r) => r.id === relic.id)) return state;
  return {
    ...state,
    relics: [...state.relics, relic],
    stats: { ...state.stats, relicsFound: state.stats.relicsFound + 1 },
  };
}

export function translationQuality(state: GameState): number {
  if (state.stats.translations === 0) return 0;
  return state.stats.qualitySum / state.stats.translations;
}

/**
 * Consistency of translation quality: 1 = perfectly uniform, 0 = wildly varying.
 * Based on the standard deviation of per-translation quality scores.
 */
export function translationConsistency(state: GameState): number {
  const h = state.stats.qualityHistory;
  if (h.length < 2) return h.length === 1 ? 1 : 0;
  const mean = h.reduce((a, b) => a + b, 0) / h.length;
  const variance = h.reduce((a, b) => a + (b - mean) ** 2, 0) / h.length;
  return Math.max(0, 1 - Math.sqrt(variance));
}
