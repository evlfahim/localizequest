/**
 * Shop: relic rewards tied to translation quality and consistency.
 * Pure TypeScript, no DOM.
 */
import type { GameState, Relic } from './state.ts';
import { addRelic, translationQuality, translationConsistency } from './state.ts';

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  /** base gold cost */
  cost: number;
  /** relic granted on purchase */
  relic: { id: string; name: string; description: string; tier: 'weak' | 'standard' | 'strong' };
  /** minimum average quality required to buy */
  minQuality: number;
  /** minimum consistency required to buy */
  minConsistency: number;
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'shop-ink',
    name: 'Ink of Fidelity',
    description: 'A steady pen, bought with honest translation.',
    cost: 6,
    minQuality: 0.3,
    minConsistency: 0,
    relic: { id: 'shop-ink-relic', name: 'Ink of Fidelity', description: 'A steady pen, bought with honest translation.', tier: 'weak' },
  },
  {
    id: 'shop-scroll',
    name: 'Scroll of Fluency',
    description: 'A scroll that flows like a well-kept idiom.',
    cost: 14,
    minQuality: 0.6,
    minConsistency: 0.5,
    relic: { id: 'shop-scroll-relic', name: 'Scroll of Fluency', description: 'A scroll that flows like a well-kept idiom.', tier: 'standard' },
  },
  {
    id: 'shop-crown',
    name: 'Crown of the Poet',
    description: 'A crown for a consistent, lyrical translator.',
    cost: 24,
    minQuality: 0.8,
    minConsistency: 0.7,
    relic: { id: 'shop-crown-relic', name: 'Crown of the Poet', description: 'A crown for a consistent, lyrical translator.', tier: 'strong' },
  },
];

export function getShopItem(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((i) => i.id === id);
}

export interface ShopEligibility {
  item: ShopItem;
  affordable: boolean;
  qualityOk: boolean;
  consistencyOk: boolean;
  eligible: boolean;
}

export function shopEligibility(state: GameState, itemId: string): ShopEligibility {
  const item = getShopItem(itemId);
  if (!item) throw new Error(`Unknown shop item: ${itemId}`);
  const q = translationQuality(state);
  const c = translationConsistency(state);
  const affordable = state.player.gold >= item.cost;
  const qualityOk = q >= item.minQuality;
  const consistencyOk = c >= item.minConsistency;
  return { item, affordable, qualityOk, consistencyOk, eligible: affordable && qualityOk && consistencyOk };
}

export interface ShopResult {
  state: GameState;
  item: ShopItem;
  purchased: boolean;
  reason?: string;
}

/**
 * Buy a shop item. Requires gold, quality and consistency thresholds.
 * On success: gold decreases, relic granted. On failure: state unchanged.
 */
export function buyItem(state: GameState, itemId: string): ShopResult {
  const elig = shopEligibility(state, itemId);
  if (!elig.eligible) {
    const reason = !elig.affordable ? 'not-enough-gold'
      : !elig.qualityOk ? 'quality-too-low'
      : 'consistency-too-low';
    return { state, item: elig.item, purchased: false, reason };
  }
  let next: GameState = {
    ...state,
    player: { ...state.player, gold: state.player.gold - elig.item.cost },
  };
  const relic: Relic = { ...elig.item.relic };
  next = addRelic(next, relic);
  return { state: next, item: elig.item, purchased: true };
}

/** Floor-clear bonus: gold and a relic scaled by quality and consistency. */
export function floorClearBonus(state: GameState): { state: GameState; gold: number; relic?: Relic } {
  const q = translationQuality(state);
  const c = translationConsistency(state);
  const gold = Math.round(q * 10 + c * 10);
  let next: GameState = {
    ...state,
    player: { ...state.player, gold: state.player.gold + gold },
  };
  let relic: Relic | undefined;
  if (q >= 0.8 && c >= 0.7) {
    relic = { id: 'floor-clear-crown', name: 'Floor-Clear Laurel', description: 'A laurel for a flawless run.', tier: 'strong' };
    next = addRelic(next, relic);
  } else if (q >= 0.5) {
    relic = { id: 'floor-clear-token', name: 'Floor-Clear Token', description: 'A token of passage.', tier: 'weak' };
    next = addRelic(next, relic);
  }
  return { state: next, gold, relic };
}
