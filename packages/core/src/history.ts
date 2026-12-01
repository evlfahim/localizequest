/**
 * Run history and translation-quality scoring.
 * Pure TypeScript, no DOM: persistence is injected via a StorageLike interface
 * (localStorage in the browser, in-memory in headless contexts).
 */
import type { GameState, LanguageCode } from './state.ts';
import { translationQuality, translationConsistency } from './state.ts';

export interface RunRecord {
  id: string;
  date: string;
  language: LanguageCode;
  outcome: 'victory' | 'dead' | 'ongoing';
  floorsCleared: number;
  turns: number;
  translations: number;
  quality: number;
  consistency: number;
  relics: number;
  gold: number;
  /** composite translation-quality score */
  score: number;
}

/** Minimal storage contract (satisfied by localStorage and in-memory shims). */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const HISTORY_KEY = 'localizequest.history.v1';
export const MAX_HISTORY = 20;

/** Composite score: quality dominates, consistency and relics add depth. */
export function scoreRun(state: GameState): number {
  const q = translationQuality(state);
  const c = translationConsistency(state);
  const floorsCleared = Math.max(0, state.floor.index - 1);
  return Math.round(q * 100 + c * 50 + state.relics.length * 5 + floorsCleared * 10);
}

export function summarizeRun(state: GameState, id?: string, date?: string): RunRecord {
  const q = translationQuality(state);
  const c = translationConsistency(state);
  return {
    id: id ?? `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    date: date ?? new Date().toISOString(),
    language: state.language,
    outcome: state.outcome,
    floorsCleared: Math.max(0, state.floor.index - 1),
    turns: state.stats.turns,
    translations: state.stats.translations,
    quality: q,
    consistency: c,
    relics: state.relics.length,
    gold: state.player.gold,
    score: scoreRun(state),
  };
}

export function loadHistory(storage: StorageLike, key: string = HISTORY_KEY): RunRecord[] {
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((r): r is RunRecord =>
      r && typeof r === 'object' && typeof r.id === 'string' && typeof r.score === 'number');
  } catch {
    return [];
  }
}

export function saveRun(storage: StorageLike, record: RunRecord, key: string = HISTORY_KEY): RunRecord[] {
  const existing = loadHistory(storage, key).filter((r) => r.id !== record.id);
  const next = [record, ...existing].slice(0, MAX_HISTORY);
  storage.setItem(key, JSON.stringify(next));
  return next;
}

export function clearHistory(storage: StorageLike, key: string = HISTORY_KEY): void {
  storage.removeItem(key);
}

/** In-memory StorageLike for headless/tests. */
export function createMemoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => (data.has(k) ? data.get(k)! : null),
    setItem: (k, v) => { data.set(k, String(v)); },
    removeItem: (k) => { data.delete(k); },
  };
}
