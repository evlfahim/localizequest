import { describe, it, expect } from 'vitest';
import { createGame } from './state.ts';
import { summarizeRun, scoreRun, loadHistory, saveRun, clearHistory, createMemoryStorage, MAX_HISTORY } from './history.ts';

describe('history', () => {
  it('summarizeRun computes quality/consistency/score', () => {
    let g = createGame('en');
    g = { ...g, stats: { ...g.stats, translations: 2, qualitySum: 1.5, qualityHistory: [0.7, 0.8] } };
    const rec = summarizeRun(g, 'id1', '2026-01-01T00:00:00Z');
    expect(rec.id).toBe('id1');
    expect(rec.quality).toBeCloseTo(0.75);
    expect(rec.score).toBeGreaterThan(0);
    expect(rec.outcome).toBe('ongoing');
  });

  it('scoreRun rewards quality and consistency', () => {
    let g = createGame('en');
    g = { ...g, stats: { ...g.stats, translations: 2, qualitySum: 1.8, qualityHistory: [0.9, 0.9] } };
    const s = scoreRun(g);
    expect(s).toBeGreaterThan(0);
  });

  it('saveRun prepends and caps at MAX_HISTORY', () => {
    const storage = createMemoryStorage();
    for (let i = 0; i < MAX_HISTORY + 5; i++) {
      const g = createGame('en');
      saveRun(storage, summarizeRun(g, `id-${i}`, `2026-01-0${(i % 9) + 1}T00:00:00Z`));
    }
    const h = loadHistory(storage);
    expect(h.length).toBe(MAX_HISTORY);
    expect(h[0].id).toBe(`id-${MAX_HISTORY + 4}`);
  });

  it('loadHistory returns [] on corrupt data', () => {
    const storage = createMemoryStorage();
    storage.setItem('localizequest.history.v1', 'not json');
    expect(loadHistory(storage)).toEqual([]);
    storage.setItem('localizequest.history.v1', '{"a":1}');
    expect(loadHistory(storage)).toEqual([]);
  });

  it('clearHistory empties storage', () => {
    const storage = createMemoryStorage();
    saveRun(storage, summarizeRun(createGame('en'), 'x'));
    clearHistory(storage);
    expect(loadHistory(storage)).toEqual([]);
  });

  it('saveRun dedupes by id', () => {
    const storage = createMemoryStorage();
    saveRun(storage, summarizeRun(createGame('en'), 'dup'));
    saveRun(storage, summarizeRun(createGame('en'), 'dup'));
    expect(loadHistory(storage).filter((r) => r.id === 'dup').length).toBe(1);
  });
});
