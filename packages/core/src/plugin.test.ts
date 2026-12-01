import { describe, it, expect } from 'vitest';
import { plugin } from './plugin.ts';

describe('plugin manifest', () => {
  it('exposes name and version', () => {
    expect(plugin.name).toBe('localizequest');
    expect(plugin.version).toBe('0.1.0');
  });
  it('init creates a fresh run', () => {
    const s = plugin.init('fr');
    expect(s.language).toBe('fr');
    expect(s.over).toBe(false);
  });
  it('onTurn advances the player', () => {
    const s = plugin.init('en');
    const s2 = plugin.onTurn(s, 'right');
    expect(s2.player.x).toBe(s.player.x + 1);
  });
  it('onTranslate applies a choice', () => {
    const s = plugin.init('en');
    const s2 = plugin.onTranslate(s, 'sign-welcome', 'poetic');
    expect(s2.stats.translations).toBe(1);
  });
});
