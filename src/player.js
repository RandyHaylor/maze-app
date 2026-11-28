// Module M3 (player): a first-person player that moves one cell at a time through a maze.
// Interface: createPlayer(maze) -> { position, facing, walk(direction) }
// Position: { x, y } (worker choice pending user confirmation, same shape as M1 cells).
// Facing: 'north' | 'east' | 'south' | 'west' (worker choice pending user confirmation, same as M1 directions).
// Walk directions: 'forward' | 'back' | 'left' | 'right', relative to facing (worker choice pending user confirmation).
// No 3D or rendering code belongs in this module.

const STEP = {
  north: { dx: 0, dy: -1 },
  east: { dx: 1, dy: 0 },
  south: { dx: 0, dy: 1 },
  west: { dx: -1, dy: 0 },
};
const OPPOSITE = { north: 'south', east: 'west', south: 'north', west: 'east' };
const TURN_LEFT = { north: 'west', west: 'south', south: 'east', east: 'north' };
const TURN_RIGHT = { north: 'east', east: 'south', south: 'west', west: 'north' };

// Maps a walk direction relative to facing onto the compass direction of the wall to test.
function compassFor(facing, relative) {
  switch (relative) {
    case 'forward':
      return facing;
    case 'back':
      return OPPOSITE[facing];
    case 'left':
      return TURN_LEFT[facing];
    case 'right':
      return TURN_RIGHT[facing];
    default:
      throw new RangeError(`unknown relative direction: ${String(relative)}`);
  }
}

// The player starts on the maze's start cell, facing north (worker choice pending user confirmation).
// Walls come from maze.hasWall(cell, direction); a wall stops the player, so it stays on its cell.
export function createPlayer(maze) {
  let position = { x: maze.start.x, y: maze.start.y };
  const facing = 'north';

  return {
    get position() {
      return { ...position };
    },
    get facing() {
      return facing;
    },
    walk(direction) {
      const compass = compassFor(facing, direction);
      if (maze.hasWall(position, compass)) {
        return;
      }
      position = { x: position.x + STEP[compass].dx, y: position.y + STEP[compass].dy };
    },
  };
}
