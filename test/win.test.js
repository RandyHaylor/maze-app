// Interface tests for module M6 (win).
// Approved interface (from the planning brief for node 24): createWinCheck(maze) returns check(player);
// check(player) is true when the player is on the exit square.
// The brief also says the page shows the "you win" message; that is page behaviour, not part of this module's
// interface, so it is not tested here.
// Worker choices pending user confirmation (VERIFY WITH USER:): the player is read as player.position = { x, y }
// (the M3 player shape); check(player) is tested to return false off the exit square, which the brief implies
// but does not state in words; the test maze uses the M1 maze shape { start, exit, hasWall }.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWinCheck } from '../src/win.js';

const SIZE = 12;

// A hand-built maze with the M1 shape. Walls are not used by win checks, so hasWall is a stub that returns false.
function makeMaze(exit = { x: 7, y: 3 }) {
  return {
    start: { x: 0, y: 0 },
    exit: { ...exit },
    hasWall() {
      return false;
    },
  };
}

// A player at a given cell, using the M3 player shape.
function makePlayer(x, y) {
  return { position: { x, y }, facing: 'north' };
}

test('createWinCheck(maze) returns a check function', () => {
  const check = createWinCheck(makeMaze());
  assert.equal(typeof check, 'function');
});

test('check(player) returns true when the player is on the exit square', () => {
  const maze = makeMaze({ x: 7, y: 3 });
  const check = createWinCheck(maze);
  assert.equal(check(makePlayer(7, 3)), true);
});

test('check(player) returns true on the exit square of a maze with a different exit', () => {
  const maze = makeMaze({ x: SIZE - 1, y: SIZE - 1 });
  const check = createWinCheck(maze);
  assert.equal(check(makePlayer(SIZE - 1, SIZE - 1)), true);
});

test('check(player) returns false when the player is on a cell next to the exit', () => {
  const maze = makeMaze({ x: 7, y: 3 });
  const check = createWinCheck(maze);
  for (const [x, y] of [[6, 3], [8, 3], [7, 2], [7, 4]]) {
    assert.equal(check(makePlayer(x, y)), false, `player at (${x}, ${y}) is not on the exit (7, 3)`);
  }
});

test('check(player) returns false when the player is on the start square', () => {
  const maze = makeMaze({ x: 7, y: 3 });
  const check = createWinCheck(maze);
  assert.equal(check(makePlayer(maze.start.x, maze.start.y)), false);
});
