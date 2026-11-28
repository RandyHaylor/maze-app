// Interface tests for module M1 (maze grid).
// Approved interface: generateMaze(size = 12) returns a maze with hasWall(cell, direction),
// a start cell and an exit cell; random each time; size 12 by 12.
// Cell shape { x, y } and direction names are worker choices pending user confirmation.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateMaze } from '../src/maze-grid.js';

const DIRECTIONS = ['north', 'east', 'south', 'west'];
const SIZE = 12;

function allCells(size) {
  const cells = [];
  for (let x = 0; x < size; x += 1) {
    for (let y = 0; y < size; y += 1) {
      cells.push({ x, y });
    }
  }
  return cells;
}

function wallSignature(maze, size) {
  return allCells(size)
    .map((cell) => DIRECTIONS.map((d) => (maze.hasWall(cell, d) ? '1' : '0')).join(''))
    .join('');
}

function isInsideGrid(cell, size) {
  return (
    cell !== null &&
    typeof cell === 'object' &&
    Number.isInteger(cell.x) &&
    Number.isInteger(cell.y) &&
    cell.x >= 0 &&
    cell.x < size &&
    cell.y >= 0 &&
    cell.y < size
  );
}

test('generateMaze() with no argument returns an object with hasWall, start and exit', () => {
  const maze = generateMaze();
  assert.equal(typeof maze, 'object');
  assert.notEqual(maze, null);
  assert.equal(typeof maze.hasWall, 'function');
  assert.ok('start' in maze, 'maze has a start cell property');
  assert.ok('exit' in maze, 'maze has an exit cell property');
});

test('start and exit are cells inside a 12 by 12 grid', () => {
  const maze = generateMaze();
  assert.ok(isInsideGrid(maze.start, SIZE), `start ${JSON.stringify(maze.start)} is inside 12x12`);
  assert.ok(isInsideGrid(maze.exit, SIZE), `exit ${JSON.stringify(maze.exit)} is inside 12x12`);
});

test('start and exit are different cells', () => {
  const maze = generateMaze();
  assert.notDeepEqual(maze.start, maze.exit);
});

test('hasWall(cell, direction) returns a boolean for every cell of a 12 by 12 grid', () => {
  const maze = generateMaze();
  for (const cell of allCells(SIZE)) {
    for (const direction of DIRECTIONS) {
      assert.equal(
        typeof maze.hasWall(cell, direction),
        'boolean',
        `hasWall(${JSON.stringify(cell)}, '${direction}') returns a boolean`,
      );
    }
  }
});

test('generateMaze(size) uses the given size for the grid', () => {
  const size = 5;
  const maze = generateMaze(size);
  assert.ok(isInsideGrid(maze.start, size), `start ${JSON.stringify(maze.start)} is inside 5x5`);
  assert.ok(isInsideGrid(maze.exit, size), `exit ${JSON.stringify(maze.exit)} is inside 5x5`);
  for (const cell of allCells(size)) {
    for (const direction of DIRECTIONS) {
      assert.equal(typeof maze.hasWall(cell, direction), 'boolean');
    }
  }
});

test('each call to generateMaze() returns a different maze', () => {
  const first = generateMaze();
  const second = generateMaze();
  const differs =
    wallSignature(first, SIZE) !== wallSignature(second, SIZE) ||
    JSON.stringify(first.start) !== JSON.stringify(second.start) ||
    JSON.stringify(first.exit) !== JSON.stringify(second.exit);
  assert.ok(differs, 'two generated mazes are not identical');
});
