import { describe, it, expect } from 'vitest';
import { createGame } from './state.ts';
import { getPuzzle, puzzlesForFloor, verifyPuzzle, PUZZLES } from './puzzles.ts';

describe('puzzles', () => {
  it('has unique ids and valid required strategies', () => {
    const ids = PUZZLES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PUZZLES) {
      expect(['literal', 'idiomatic', 'poetic', 'machine']).toContain(p.requiredStrategy);
    }
  });

  it('looks up puzzles by id', () => {
    expect(getPuzzle('shrine-inscription')?.requiredStrategy).toBe('poetic');
    expect(getPuzzle('nope')).toBeUndefined();
  });

  it('rotates puzzles per floor', () => {
    const f1 = puzzlesForFloor(1).map((p) => p.id);
    const f2 = puzzlesForFloor(2).map((p) => p.id);
    expect(f1).not.toEqual(f2);
    expect(f1).toHaveLength(2);
  });

  it('verifies a correct attempt and grants reward', () => {
    let g = createGame();
    const before = g.player.gold;
    const r = verifyPuzzle(g, 'shrine-inscription', 'poetic');
    expect(r.success).toBe(true);
    expect(r.state.player.gold).toBe(before + 12);
    expect(r.state.relics.some((x) => x.id === 'shrine-inscription-relic')).toBe(true);
    expect(r.state.stats.translations).toBe(1);
  });

  it('fails a wrong register and costs gold', () => {
    let g = createGame();
    g = { ...g, player: { ...g.player, gold: 10 } };
    const r = verifyPuzzle(g, 'gate-warning', 'poetic');
    expect(r.success).toBe(false);
    expect(r.state.player.gold).toBe(8);
    expect(r.state.relics).toHaveLength(0);
  });

  it('throws on unknown puzzle', () => {
    expect(() => verifyPuzzle(createGame(), 'nope', 'literal')).toThrow();
  });
});
