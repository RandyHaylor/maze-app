// Module M1 (maze grid): generates a random perfect maze on a square grid.
// Interface: generateMaze(size = 12) -> { start, exit, hasWall(cell, direction) }
// Cell: { x, y } with 0 <= x < size and 0 <= y < size.
// Direction: 'north' | 'east' | 'south' | 'west'.
// No 3D or rendering code belongs in this module.

const STEP = {
  north: { dx: 0, dy: -1, opposite: 'south' },
  east: { dx: 1, dy: 0, opposite: 'west' },
  south: { dx: 0, dy: 1, opposite: 'north' },
  west: { dx: -1, dy: 0, opposite: 'east' },
};

function randomIndex(count) {
  return Math.floor(Math.random() * count);
}

// Carves a perfect maze (every cell reachable, no loops) with an iterative
// randomised depth-first search. Every wall starts closed; carving removes the
// wall between two neighbours on both sides, so hasWall is symmetric.
function carveWalls(size) {
  const walls = Array.from({ length: size * size }, () => ({
    north: true,
    east: true,
    south: true,
    west: true,
  }));
  const visited = new Array(size * size).fill(false);
  const stack = [randomIndex(size * size)];
  visited[stack[stack.length - 1]] = true;

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const x = current % size;
    const y = Math.floor(current / size);
    const open = [];
    for (const direction of Object.keys(STEP)) {
      const nx = x + STEP[direction].dx;
      const ny = y + STEP[direction].dy;
      if (nx >= 0 && nx < size && ny >= 0 && ny < size && !visited[ny * size + nx]) {
        open.push({ direction, index: ny * size + nx });
      }
    }
    if (open.length === 0) {
      stack.pop();
      continue;
    }
    const { direction, index } = open[randomIndex(open.length)];
    walls[current][direction] = false;
    walls[index][STEP[direction].opposite] = false;
    visited[index] = true;
    stack.push(index);
  }
  return walls;
}

export function generateMaze(size = 12) {
  const walls = carveWalls(size);
  const startIndex = randomIndex(size * size);
  // Offset by 1..n-1 so the exit always differs from the start.
  const exitIndex = (startIndex + 1 + randomIndex(size * size - 1)) % (size * size);
  const toCell = (index) => ({ x: index % size, y: Math.floor(index / size) });

  return {
    start: toCell(startIndex),
    exit: toCell(exitIndex),
    hasWall(cell, direction) {
      if (!Object.prototype.hasOwnProperty.call(STEP, direction)) {
        throw new RangeError(`unknown direction: ${String(direction)}`);
      }
      const inside =
        cell !== null &&
        typeof cell === 'object' &&
        Number.isInteger(cell.x) &&
        Number.isInteger(cell.y) &&
        cell.x >= 0 &&
        cell.x < size &&
        cell.y >= 0 &&
        cell.y < size;
      if (!inside) {
        throw new RangeError(`cell outside ${size}x${size} grid: ${JSON.stringify(cell)}`);
      }
      return walls[cell.y * size + cell.x][direction];
    },
  };
}
