import { describe, it, expect } from 'vitest';
import { createGame, createPlayer, createFloor, addRelic, translationQuality } from './state.ts';

describe('state', () => {
  it('creates a player with defaults', () => {
    const p = createPlayer();
    expect(p.hp).toBe(20);
    expect(p.gold).toBe(0);
  });

  it('creates a bordered floor with shrine and exit', () => {
    const f = createFloor(1);
    expect(f.tiles.length).toBe(f.height);
    expect(f.tiles[0][0]).toBe(1);
    expect(f.tiles[f.height - 1][f.width - 1]).toBe(1);
    const flat = f.tiles.flat();
    expect(flat).toContain(2);
    expect(flat).toContain(4);
  });

  it('creates a fresh game', () => {
    const g = createGame('fr');
    expect(g.language).toBe('fr');
    expect(g.over).toBe(false);
    expect(g.outcome).toBe('ongoing');
    expect(g.relics).toHaveLength(0);
  });

  it('adds relics once and tracks stats', () => {
    let g = createGame();
    g = addRelic(g, { id: 'r1', name: 'A', description: '', tier: 'weak' });
    g = addRelic(g, { id: 'r1', name: 'A', description: '', tier: 'weak' });
    expect(g.relics).toHaveLength(1);
    expect(g.stats.relicsFound).toBe(1);
  });

  it('computes translation quality', () => {
    let g = createGame();
    expect(translationQuality(g)).toBe(0);
    g = { ...g, stats: { ...g.stats, translations: 2, qualitySum: 6 } };
    expect(translationQuality(g)).toBe(3);
  });
});
