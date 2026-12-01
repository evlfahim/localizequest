/**
 * Turn loop and movement for LocalizeQuest.
 * Pure TypeScript, no DOM.
 */
import type { GameState, Floor } from './state.ts';
import { MAX_FLOOR, createFloor } from './state.ts';

export type Direction = 'up' | 'down' | 'left' | 'right';

export const DIRECTIONS: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export const TILE_FLOOR = 0;
export const TILE_WALL = 1;
export const TILE_SHRINE = 2;
export const TILE_SHOP = 3;
export const TILE_EXIT = 4;

export function tileAt(floor: Floor, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= floor.width || y >= floor.height) return TILE_WALL;
  return floor.tiles[y][x];
}

export function isWalkable(floor: Floor, x: number, y: number): boolean {
  return tileAt(floor, x, y) !== TILE_WALL;
}

function advanceFloor(state: GameState): GameState {
  const nextIndex = state.floor.index + 1;
  if (nextIndex > MAX_FLOOR) {
    return { ...state, over: true, outcome: 'victory' };
  }
  const floor = createFloor(nextIndex);
  return {
    ...state,
    floor,
    player: { ...state.player, x: 1, y: 1 },
  };
}

/**
 * Advance one turn: move the player in the given direction.
 * Bumping a wall still consumes a turn. Stepping on the exit advances the floor.
 */
export function move(state: GameState, dir: Direction): GameState {
  if (state.over) return state;
  const { dx, dy } = DIRECTIONS[dir];
  const nx = state.player.x + dx;
  const ny = state.player.y + dy;
  const stats = { ...state.stats, turns: state.stats.turns + 1 };

  if (!isWalkable(state.floor, nx, ny)) {
    return { ...state, stats };
  }

  const player = { ...state.player, x: nx, y: ny };
  let next: GameState = { ...state, player, stats };

  const tile = tileAt(next.floor, nx, ny);
  if (tile === TILE_EXIT) {
    next = advanceFloor(next);
  }
  return next;
}

/** Run a scripted sequence of directions. */
export function runTurns(state: GameState, dirs: Direction[]): GameState {
  return dirs.reduce((s, d) => move(s, d), state);
}
