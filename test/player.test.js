// Interface tests for module M3 (player).
// Approved interface (summary from the planning brief): createPlayer(maze) returns position and facing;
// walk(direction) moves one cell unless a wall blocks it; walking forward, back and sidestep are supported;
// walls stop the player.
// Worker choices pending user confirmation: the player is the returned object's walk method;
// walk directions are 'forward' | 'back' | 'left' | 'right' relative to facing; sidestep is 'left' and 'right';
// position is { x, y }; facing is a compass direction. Start cell and facing turns are not tested here.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlayer } from '../src/player.js';

const FACINGS = ['north', 'east', 'south', 'west'];
const SIZE = 12;

const STEP = {
  north: { dx: 0, dy: -1 },
  east: { dx: 1, dy: 0 },
  south: { dx: 0, dy: 1 },
  west: { dx: -1, dy: 0 },
};
const OPPOSITE = { north: 'south', east: 'west', south: 'north', west: 'east' };
const TURN_LEFT = { north: 'west', west: 'south', south: 'east', east: 'north' };
const TURN_RIGHT = { north: 'east', east: 'south', south: 'west', west: 'north' };

// Maps a walk direction relative to facing onto a compass direction.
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
      throw new RangeError(`unknown relative direction: ${relative}`);
  }
}

// A hand-built maze with the same hasWall(cell, direction) shape as module M1.
// Walls are the cell-and-direction keys in `blocked`, so tests can add or remove walls after createPlayer.
function makeMaze(blocked = new Set()) {
  return {
    start: { x: 5, y: 5 },
    exit: { x: 6, y: 6 },
    hasWall(cell, direction) {
      return blocked.has(`${cell.x},${cell.y},${direction}`);
    },
  };
}

function wallKey(position, compass) {
  return `${position.x},${position.y},${compass}`;
}

// Reads the player's starting position and facing, failing with a clear message if either is not a valid value.
// Returns a copy of the position so later walks do not change it.
function readStart(player) {
  assert.ok(isInsideGrid(player.position, SIZE), `position ${JSON.stringify(player.position)} is a cell inside 12x12`);
  assert.ok(FACINGS.includes(player.facing), `facing ${JSON.stringify(player.facing)} is a compass direction`);
  return { position: { ...player.position }, facing: player.facing };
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

// Asserts the player moved exactly one cell in the given compass direction.
function assertMovedOneCell(player, before, compass) {
  const { dx, dy } = STEP[compass];
  assert.deepEqual(
    player.position,
    { x: before.x + dx, y: before.y + dy },
    `walking ${compass} moves one cell from ${JSON.stringify(before)}`,
  );
}

test('createPlayer(maze) returns an object with position, facing and walk', () => {
  const player = createPlayer(makeMaze());
  assert.equal(typeof player, 'object');
  assert.notEqual(player, null);
  assert.ok(isInsideGrid(player.position, SIZE), `position ${JSON.stringify(player.position)} is a cell inside 12x12`);
  assert.ok(FACINGS.includes(player.facing), `facing ${JSON.stringify(player.facing)} is a compass direction`);
  assert.equal(typeof player.walk, 'function');
});

test("walk('forward') moves one cell in the facing direction when no wall blocks it", () => {
  const player = createPlayer(makeMaze());
  const { position, facing } = readStart(player);
  player.walk('forward');
  assertMovedOneCell(player, position, compassFor(facing, 'forward'));
});

test("walk('back') moves one cell opposite the facing direction when no wall blocks it", () => {
  const player = createPlayer(makeMaze());
  const { position, facing } = readStart(player);
  player.walk('back');
  assertMovedOneCell(player, position, compassFor(facing, 'back'));
});

test("walk('left') sidesteps one cell to the left of the facing direction when no wall blocks it", () => {
  const player = createPlayer(makeMaze());
  const { position, facing } = readStart(player);
  player.walk('left');
  assertMovedOneCell(player, position, compassFor(facing, 'left'));
});

test("walk('right') sidesteps one cell to the right of the facing direction when no wall blocks it", () => {
  const player = createPlayer(makeMaze());
  const { position, facing } = readStart(player);
  player.walk('right');
  assertMovedOneCell(player, position, compassFor(facing, 'right'));
});

// Each blocked case first checks the same walk moves when no wall is present (control),
// so a placeholder that never moves cannot pass by accident.
for (const relative of ['forward', 'back', 'left', 'right']) {
  test(`a wall stops walk('${relative}') and the player does not pass through it`, () => {
    const blocked = new Set();
    const player = createPlayer(makeMaze(blocked));
    const { position, facing } = readStart(player);
    const compass = compassFor(facing, relative);

    blocked.add(wallKey(position, compass));
    player.walk(relative);
    assert.deepEqual(player.position, position, `walking ${relative} into a wall leaves the player in place`);

    blocked.clear();
    player.walk(relative);
    assertMovedOneCell(player, position, compass);
  });
}

test('repeated walks into a wall never move the player through it', () => {
  const blocked = new Set();
  const player = createPlayer(makeMaze(blocked));
  const { position, facing } = readStart(player);

  blocked.add(wallKey(position, compassFor(facing, 'forward')));
  for (let i = 0; i < 3; i += 1) {
    player.walk('forward');
  }
  assert.deepEqual(player.position, position, 'three forward walks into a wall leave the player in place');
});
