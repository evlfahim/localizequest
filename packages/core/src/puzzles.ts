/**
 * Localization puzzles: inscription-matching tasks.
 * The player must read an inscription and choose the register (strategy)
 * that fits its context. Pure TypeScript, no DOM.
 */
import type { GameState, Relic, TranslationStrategy } from './state.ts';
import { addRelic } from './state.ts';

export interface Puzzle {
  id: string;
  /** the inscription text shown in the room */
  inscription: string;
  /** the register (strategy) the inscription demands */
  requiredStrategy: TranslationStrategy;
  hint: string;
  reward: {
    gold: number;
    quality: number;
    relic?: { id: string; name: string; description: string; tier: 'weak' | 'standard' | 'strong' };
  };
}

export const PUZZLES: Puzzle[] = [
  {
    id: 'shrine-inscription',
    inscription: 'Here lies the forgotten tongue. Speak gently.',
    requiredStrategy: 'poetic',
    hint: 'A shrine asks for reverence — a lyrical register.',
    reward: {
      gold: 12,
      quality: 0.9,
      relic: { id: 'shrine-inscription-relic', name: 'Whispering Stone', description: 'A stone that remembers the verse.', tier: 'strong' },
    },
  },
  {
    id: 'gate-warning',
    inscription: 'Mind the threshold. The way is narrow.',
    requiredStrategy: 'literal',
    hint: 'A warning sign wants plain, unambiguous words.',
    reward: {
      gold: 6,
      quality: 0.6,
      relic: { id: 'gate-warning-relic', name: 'Clear Signpost', description: 'A sign that says exactly what it means.', tier: 'weak' },
    },
  },
  {
    id: 'merchant-greeting',
    inscription: 'Welcome, friend! The road is long and the purse is light.',
    requiredStrategy: 'idiomatic',
    hint: 'A merchant greets in the local idiom.',
    reward: {
      gold: 9,
      quality: 0.8,
      relic: { id: 'merchant-greeting-relic', name: 'Friendly Ledger', description: 'A ledger written in warm, familiar phrasing.', tier: 'standard' },
    },
  },
  {
    id: 'oracle-riddle',
    inscription: 'The machine counts, the poet dreams, the literalist measures.',
    requiredStrategy: 'machine',
    hint: 'An oracle lists the registers — pick the one that counts.',
    reward: {
      gold: 5,
      quality: 0.35,
    },
  },
];

export function getPuzzle(id: string): Puzzle | undefined {
  return PUZZLES.find((p) => p.id === id);
}

/** Rotate puzzles per floor so each floor offers a different mix. */
export function puzzlesForFloor(floorIndex: number): Puzzle[] {
  const start = (floorIndex - 1) % PUZZLES.length;
  return [PUZZLES[start], PUZZLES[(start + 1) % PUZZLES.length]];
}

export interface PuzzleResult {
  state: GameState;
  puzzle: Puzzle;
  success: boolean;
}

/**
 * Verify a puzzle attempt: the chosen strategy must match the required register.
 * Success grants gold/quality/relic; failure costs a little gold and records low quality.
 */
export function verifyPuzzle(state: GameState, puzzleId: string, strategy: TranslationStrategy): PuzzleResult {
  const puzzle = getPuzzle(puzzleId);
  if (!puzzle) throw new Error(`Unknown puzzle: ${puzzleId}`);

  const success = strategy === puzzle.requiredStrategy;
  let next: GameState = {
    ...state,
    player: {
      ...state.player,
      gold: state.player.gold + (success ? puzzle.reward.gold : -2),
    },
    stats: {
      ...state.stats,
      translations: state.stats.translations + 1,
      qualitySum: state.stats.qualitySum + (success ? puzzle.reward.quality : 0.1),
      qualityHistory: [...state.stats.qualityHistory, success ? puzzle.reward.quality : 0.1],
    },
  };

  if (success && puzzle.reward.relic) {
    const relic: Relic = { ...puzzle.reward.relic };
    next = addRelic(next, relic);
  }
  return { state: next, puzzle, success };
}
