import { describe, it, expect } from 'vitest';
import { createGame, translationQuality, translationConsistency } from './state.ts';
import { SHOP_ITEMS, getShopItem, shopEligibility, buyItem, floorClearBonus } from './shop.ts';

function gameWith(quality: number, _consistency: number, gold = 100) {
  let g = createGame();
  g = { ...g, player: { ...g.player, gold } };
  // simulate translations to set quality/consistency
  const history = [quality, quality, quality];
  g = { ...g, stats: { ...g.stats, translations: 3, qualitySum: quality * 3, qualityHistory: history } };
  return g;
}

describe('shop', () => {
  it('has unique item ids', () => {
    const ids = SHOP_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('getShopItem finds by id', () => {
    expect(getShopItem('shop-ink')?.name).toBe('Ink of Fidelity');
    expect(getShopItem('nope')).toBeUndefined();
  });

  it('eligibility requires gold, quality and consistency', () => {
    let g = gameWith(0.9, 0.9, 100);
    const elig = shopEligibility(g, 'shop-crown');
    expect(elig.eligible).toBe(true);
    g = { ...g, player: { ...g.player, gold: 1 } };
    expect(shopEligibility(g, 'shop-crown').eligible).toBe(false);
    g = gameWith(0.2, 0.2, 100);
    expect(shopEligibility(g, 'shop-crown').eligible).toBe(false);
  });

  it('buyItem deducts gold and grants relic', () => {
    let g = gameWith(0.9, 0.9, 100);
    const r = buyItem(g, 'shop-scroll');
    expect(r.purchased).toBe(true);
    expect(r.state.player.gold).toBe(100 - 14);
    expect(r.state.relics.some((x) => x.id === 'shop-scroll-relic')).toBe(true);
  });

  it('buyItem fails without changing state', () => {
    let g = gameWith(0.1, 0.1, 1);
    const r = buyItem(g, 'shop-crown');
    expect(r.purchased).toBe(false);
    expect(r.reason).toBeDefined();
    expect(r.state.player.gold).toBe(1);
    expect(r.state.relics).toHaveLength(0);
  });

  it('floorClearBonus scales with quality and consistency', () => {
    let g = gameWith(0.9, 0.9, 0);
    const r = floorClearBonus(g);
    expect(r.gold).toBeGreaterThan(0);
    expect(r.relic?.tier).toBe('strong');
    expect(r.state.player.gold).toBe(r.gold);
  });

  it('floorClearBonus grants weak relic at moderate quality', () => {
    let g = gameWith(0.6, 0.6, 0);
    const r = floorClearBonus(g);
    expect(r.relic?.tier).toBe('weak');
  });

  it('translationConsistency is 1 for uniform history and 0 for empty', () => {
    let g = createGame();
    expect(translationConsistency(g)).toBe(0);
    g = { ...g, stats: { ...g.stats, translations: 2, qualitySum: 1.6, qualityHistory: [0.8, 0.8] } };
    expect(translationConsistency(g)).toBeCloseTo(1);
    expect(translationQuality(g)).toBeCloseTo(0.8);
  });
});
