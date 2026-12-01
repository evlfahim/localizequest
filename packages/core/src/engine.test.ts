import { describe, it, expect } from 'vitest';
import { createGame } from './state';
import { move, runTurns, tileAt, isWalkable, TILE_WALL, TILE_EXIT } from './engine';

describe('engine', () => {
  it('moves the player and increments turns', () => {
    const s = createGame();
    const n = move(s, 'right');
    expect(n.player.x).toBe(2);
    expect(n.stats.turns).toBe(1);
  });

  it('bumping a wall consumes a turn but does not move', () => {
    const s = createGame();
    const n = move(s, 'up'); // y=1 -> y=0 wall
    expect(n.player.y).toBe(1);
    expect(n.stats.turns).toBe(1);
  });

  it('isWalkable rejects walls and out-of-bounds', () => {
    const s = createGame();
    expect(isWalkable(s.floor, 0, 0)).toBe(false);
    expect(isWalkable(s.floor, -1, 1)).toBe(false);
    expect(isWalkable(s.floor, 1, 1)).toBe(true);
  });

  it('stepping on exit advances the floor and resets player position', () => {
    let s = createGame();
    // walk right to exit column (width-2 = 10) and down to exit row (height-2 = 8)
    // player starts at (1,1); exit at (10,8)
    const dirs = ['right','right','right','right','right','right','right','right','right','down','down','down','down','down','down','down'] as const;
    s = runTurns(s, [...dirs]);
    expect(s.floor.index).toBe(2);
    expect(s.player.x).toBe(1);
    expect(s.player.y).toBe(1);
  });

  it('reaching the final floor exit ends the run with victory', () => {
    let s = createGame();
    // force floor 5 by stepping exits repeatedly; simpler: set floor index via repeated moves
    // Instead, directly test advanceFloor via exit stepping on floor 5
    s = { ...s, floor: { ...s.floor, index: 5 } };
    // place player next to exit and step onto it
    s = { ...s, player: { ...s.player, x: 9, y: 8 } };
    s = move(s, 'right');
    expect(s.over).toBe(true);
    expect(s.outcome).toBe('victory');
  });

  it('does not move when the run is over', () => {
    let s = createGame();
    s = { ...s, over: true, outcome: 'dead' };
    const n = move(s, 'right');
    expect(n).toBe(s);
  });

  it('tileAt returns wall for out-of-bounds', () => {
    const s = createGame();
    expect(tileAt(s.floor, -1, 0)).toBe(TILE_WALL);
    expect(tileAt(s.floor, 0, 0)).toBe(TILE_WALL);
  });
});
