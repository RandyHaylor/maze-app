// Module M3 (player): a first-person player that moves one cell at a time through a maze.
// Interface: createPlayer(maze) -> { position, facing, walk(direction) }
// Position: { x, y } (worker choice pending user confirmation, same shape as M1 cells).
// Facing: 'north' | 'east' | 'south' | 'west' (worker choice pending user confirmation, same as M1 directions).
// Walk directions: 'forward' | 'back' | 'left' | 'right', relative to facing (worker choice pending user confirmation).
// No 3D or rendering code belongs in this module.
//
// STUB: hollow placeholder. Returns placeholder values and does not move.
// The interface tests in test/player.test.js fail until the build task implements this module.

export function createPlayer(maze) {
  return {
    position: null,
    facing: null,
    walk() {},
  };
}
