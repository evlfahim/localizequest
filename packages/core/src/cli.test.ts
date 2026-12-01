import { describe, it, expect } from 'vitest';
import { playScriptedRun } from './cli.ts';
import { scoreRun } from './history.ts';

describe('cli scripted run', () => {
  it('plays a full run to victory', () => {
    const state = playScriptedRun('en');
    expect(state.over).toBe(true);
    expect(state.outcome).toBe('victory');
    expect(state.stats.translations).toBeGreaterThan(0);
  });

  it('produces a positive score', () => {
    const state = playScriptedRun('fr');
    expect(scoreRun(state)).toBeGreaterThan(0);
  });
});
