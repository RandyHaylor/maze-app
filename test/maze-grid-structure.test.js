// Finer tests for module M1 (maze grid): structure of the generated maze.
// Complements test/maze-grid.test.js (interface tests).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateMaze } from '../src/maze-grid.js';

const STEP = {
  north: { dx: 0, dy: -1, opposite: 'south' },
  east: { dx: 1, dy: 0, opposite: 'west' },
  south: { dx: 0, dy: 1, opposite: 'north' },
  west: { dx: -1, dy: 0, opposite: 'east' },
};

function allCells(size) {
  const cells = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      cells.push({ x, y });
    }
  }
  return cells;
}

// Breadth-first search over open passages; returns the set of reachable keys.
function reachableFrom(maze, start, size) {
  const seen = new Set([`${start.x},${start.y}`]);
  const queue = [start];
  while (queue.length > 0) {
    const cell = queue.shift();
    for (const [direction, { dx, dy }] of Object.entries(STEP)) {
      if (maze.hasWall(cell, direction)) continue;
      const next = { x: cell.x + dx, y: cell.y + dy };
      const key = `${next.x},${next.y}`;
      if (next.x < 0 || next.y < 0 || next.x >= size || next.y >= size || seen.has(key)) continue;
      seen.add(key);
      queue.push(next);
    }
  }
  return seen;
}

test('every cell is reachable from the start (perfect maze, 12 by 12)', () => {
  for (let run = 0; run < 20; run += 1) {
    const maze = generateMaze();
    assert.equal(reachableFrom(maze, maze.start, 12).size, 144);
  }
});

test('the exit is reachable from the start', () => {
  for (let run = 0; run < 20; run += 1) {
    const maze = generateMaze();
    assert.ok(reachableFrom(maze, maze.start, 12).has(`${maze.exit.x},${maze.exit.y}`));
  }
});

test('a wall between two neighbours is seen the same from both sides', () => {
  const size = 12;
  const maze = generateMaze();
  for (const cell of allCells(size)) {
    for (const [direction, { dx, dy, opposite }] of Object.entries(STEP)) {
      const nx = cell.x + dx;
      const ny = cell.y + dy;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
      assert.equal(
        maze.hasWall(cell, direction),
        maze.hasWall({ x: nx, y: ny }, opposite),
        `wall between ${JSON.stringify(cell)} and ${JSON.stringify({ x: nx, y: ny })} is symmetric`,
      );
    }
  }
});

test('the outer border is closed', () => {
  const size = 12;
  const maze = generateMaze();
  for (const cell of allCells(size)) {
    for (const [direction, { dx, dy }] of Object.entries(STEP)) {
      const nx = cell.x + dx;
      const ny = cell.y + dy;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) {
        assert.equal(maze.hasWall(cell, direction), true);
      }
    }
  }
});

test('a maze has no loops: passages equal cells minus one', () => {
  const size = 12;
  const maze = generateMaze();
  let passages = 0;
  for (const cell of allCells(size)) {
    for (const direction of ['east', 'south']) {
      const { dx, dy } = STEP[direction];
      const nx = cell.x + dx;
      const ny = cell.y + dy;
      if (nx < size && ny < size && !maze.hasWall(cell, direction)) passages += 1;
    }
  }
  assert.equal(passages, size * size - 1);
});

test('hasWall throws for a cell outside the grid and for an unknown direction', () => {
  const maze = generateMaze(12);
  assert.throws(() => maze.hasWall({ x: 12, y: 0 }, 'north'), RangeError);
  assert.throws(() => maze.hasWall({ x: 0, y: -1 }, 'north'), RangeError);
  assert.throws(() => maze.hasWall({ x: 0, y: 0 }, 'up'), RangeError);
});
