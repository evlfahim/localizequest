/**
 * Translation encounters: text snippets the player must translate.
 * Pure TypeScript, no DOM.
 */
import type { GameState, Relic, TranslationStrategy } from './state.ts';
import { addRelic } from './state.ts';

export type EncounterSource = 'sign' | 'shrine' | 'enemy';

export interface StrategyChoice {
  strategy: TranslationStrategy;
  /** gold cost (negative = reward) */
  gold: number;
  /** quality score 0..1 added to stats.qualitySum */
  quality: number;
  /** optional relic granted (tier by quality) */
  relic?: { id: string; name: string; description: string; tier: 'weak' | 'standard' | 'strong' };
}

export interface Encounter {
  id: string;
  source: EncounterSource;
  /** English source text (the snippet to translate) */
  text: string;
  choices: StrategyChoice[];
}

export const ENCOUNTERS: Encounter[] = [
  {
    id: 'sign-welcome',
    source: 'sign',
    text: 'Welcome, traveler. The road is long.',
    choices: [
      { strategy: 'literal', gold: -2, quality: 0.4, relic: { id: 'sign-literal', name: 'Weathered Plaque', description: 'A plain plaque, honestly translated.', tier: 'weak' } },
      { strategy: 'idiomatic', gold: -5, quality: 0.75, relic: { id: 'sign-idiomatic', name: 'Warm Welcome', description: 'A greeting that feels like home.', tier: 'standard' } },
      { strategy: 'poetic', gold: -8, quality: 0.95, relic: { id: 'sign-poetic', name: 'Gilded Threshold', description: 'A threshold of verse.', tier: 'strong' } },
      { strategy: 'machine', gold: 1, quality: 0.2 },
    ],
  },
  {
    id: 'shrine-whisper',
    source: 'shrine',
    text: 'The stones remember what the tongues forgot.',
    choices: [
      { strategy: 'literal', gold: -3, quality: 0.45, relic: { id: 'shrine-literal', name: 'Stone Tablet', description: 'A literal record of memory.', tier: 'weak' } },
      { strategy: 'idiomatic', gold: -6, quality: 0.8, relic: { id: 'shrine-idiomatic', name: 'Echo of Tongues', description: 'A voice that carries meaning.', tier: 'standard' } },
      { strategy: 'poetic', gold: -9, quality: 0.95, relic: { id: 'shrine-poetic', name: 'Memory of Stones', description: 'A relic that hums with verse.', tier: 'strong' } },
      { strategy: 'machine', gold: 2, quality: 0.25 },
    ],
  },
  {
    id: 'guardian-oath',
    source: 'enemy',
    text: 'I am the guardian of the threshold. Speak true.',
    choices: [
      { strategy: 'literal', gold: -4, quality: 0.5, relic: { id: 'guardian-literal', name: 'Iron Oath', description: 'A blunt, honest oath.', tier: 'weak' } },
      { strategy: 'idiomatic', gold: -7, quality: 0.8, relic: { id: 'guardian-idiomatic', name: 'Guardian Sigil', description: 'A sigil of trust.', tier: 'standard' } },
      { strategy: 'poetic', gold: -10, quality: 0.95, relic: { id: 'guardian-poetic', name: 'Voice of the Threshold', description: 'The guardian speaks through you.', tier: 'strong' } },
      { strategy: 'machine', gold: 3, quality: 0.3 },
    ],
  },
];

export function getEncounter(id: string): Encounter | undefined {
  return ENCOUNTERS.find((e) => e.id === id);
}

export function encountersForFloor(floorIndex: number): Encounter[] {
  // rotate encounters by floor so each floor offers a different mix
  const start = (floorIndex - 1) % ENCOUNTERS.length;
  return [ENCOUNTERS[start], ENCOUNTERS[(start + 1) % ENCOUNTERS.length]];
}

export interface TranslationResult {
  state: GameState;
  choice: StrategyChoice;
  encounter: Encounter;
}

/**
 * Apply a translation choice to the run: adjust gold, record quality, grant relic.
 * Throws on unknown encounter/strategy.
 */
export function applyTranslation(state: GameState, encounterId: string, strategy: TranslationStrategy): TranslationResult {
  const encounter = getEncounter(encounterId);
  if (!encounter) throw new Error(`Unknown encounter: ${encounterId}`);
  const choice = encounter.choices.find((c) => c.strategy === strategy);
  if (!choice) throw new Error(`Unknown strategy ${strategy} for encounter ${encounterId}`);

  let next: GameState = {
    ...state,
    player: { ...state.player, gold: state.player.gold + choice.gold },
    stats: {
      ...state.stats,
      translations: state.stats.translations + 1,
      qualitySum: state.stats.qualitySum + choice.quality,
      qualityHistory: [...state.stats.qualityHistory, choice.quality],
    },
  };
  if (choice.relic) {
    const relic: Relic = { ...choice.relic };
    next = addRelic(next, relic);
  }
  return { state: next, choice, encounter };
}
