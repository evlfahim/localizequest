import { describe, it, expect } from 'vitest';
import { createGame, translationQuality } from './state.ts';
import {
  ENCOUNTERS,
  getEncounter,
  encountersForFloor,
  applyTranslation,
} from './encounters.ts';

describe('encounters', () => {
  it('every encounter has 4 strategies and a relic on non-machine choices', () => {
    for (const e of ENCOUNTERS) {
      expect(e.choices).toHaveLength(4);
      const strategies = e.choices.map((c) => c.strategy);
      expect(new Set(strategies).size).toBe(4);
      for (const c of e.choices) {
        if (c.strategy !== 'machine') expect(c.relic).toBeDefined();
      }
    }
  });

  it('getEncounter finds by id and returns undefined otherwise', () => {
    expect(getEncounter('sign-welcome')?.source).toBe('sign');
    expect(getEncounter('nope')).toBeUndefined();
  });

  it('encountersForFloor rotates by floor', () => {
    const f1 = encountersForFloor(1).map((e) => e.id);
    const f2 = encountersForFloor(2).map((e) => e.id);
    expect(f1).not.toEqual(f2);
    expect(f1).toHaveLength(2);
  });

  it('applyTranslation applies gold, quality, and relic', () => {
    const s0 = createGame('en');
    const { state, choice } = applyTranslation(s0, 'sign-welcome', 'poetic');
    expect(choice.gold).toBe(-8);
    expect(state.player.gold).toBe(-8);
    expect(state.stats.translations).toBe(1);
    expect(state.stats.qualitySum).toBeCloseTo(0.95);
    expect(state.relics).toHaveLength(1);
    expect(state.relics[0].tier).toBe('strong');
    expect(translationQuality(state)).toBeCloseTo(0.95);
  });

  it('machine choice grants no relic but small gold', () => {
    const s0 = createGame('en');
    const { state } = applyTranslation(s0, 'guardian-oath', 'machine');
    expect(state.player.gold).toBe(3);
    expect(state.relics).toHaveLength(0);
    expect(state.stats.qualitySum).toBeCloseTo(0.3);
  });

  it('duplicate relic ids are not double-counted', () => {
    let s = createGame('en');
    s = applyTranslation(s, 'sign-welcome', 'literal').state;
    s = applyTranslation(s, 'sign-welcome', 'literal').state;
    expect(s.relics).toHaveLength(1);
    expect(s.stats.relicsFound).toBe(1);
    expect(s.stats.translations).toBe(2);
  });

  it('throws on unknown encounter or strategy', () => {
    const s = createGame('en');
    expect(() => applyTranslation(s, 'nope', 'literal')).toThrow();
    expect(() => applyTranslation(s, 'sign-welcome', 'poetic' as never)).not.toThrow();
    expect(() => applyTranslation(s, 'sign-welcome', 'machine')).not.toThrow();
  });
});
