// Interface tests for module M5 (input).
// Interface from the task brief on planning node 22: createInput(actions) maps arrow keys, W S A D and the
// on-screen buttons to the same actions: turn (arrows and turn buttons), walk forward (W and walk button),
// back (S), sidestep (A and D). One input module serves both keyboard and phone buttons.
// The approved interface is said to be on planning node 6, which this worker cannot read; this is the
// interface as written in the task brief.
// Worker choices pending user confirmation:
// - createInput returns an object with keyDown(key) for keyboard keys and pressButton(name) for on-screen buttons.
// - The actions object has turn(direction), walkForward(), back() and sidestep(direction); directions are 'left' | 'right'.
// - Key values are 'ArrowLeft', 'ArrowRight', 'w', 's', 'a', 'd'.
// - Button names are 'turnLeft', 'turnRight', 'walkForward'.
// Not tested here, because the brief does not say: ArrowUp and ArrowDown, uppercase 'W', whether turn
// receives deltaSeconds, and keys or buttons that are not mapped.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInput } from '../src/input.js';

// An actions object that records every call in order, as [name, ...arguments].
function makeActions() {
  const calls = [];
  const actions = {
    turn(direction) {
      calls.push(['turn', direction]);
    },
    walkForward() {
      calls.push(['walkForward']);
    },
    back() {
      calls.push(['back']);
    },
    sidestep(direction) {
      calls.push(['sidestep', direction]);
    },
  };
  return { actions, calls };
}

// Presses one keyboard key on a fresh input and returns the action calls it made.
function callsForKey(key) {
  const { actions, calls } = makeActions();
  createInput(actions).keyDown(key);
  return calls;
}

// Presses one on-screen button on a fresh input and returns the action calls it made.
function callsForButton(name) {
  const { actions, calls } = makeActions();
  createInput(actions).pressButton(name);
  return calls;
}

test('createInput(actions) returns an object with keyDown and pressButton functions', () => {
  const { actions } = makeActions();
  const input = createInput(actions);
  assert.equal(typeof input, 'object');
  assert.notEqual(input, null);
  assert.equal(typeof input.keyDown, 'function');
  assert.equal(typeof input.pressButton, 'function');
});

test("ArrowLeft key calls turn('left')", () => {
  assert.deepEqual(callsForKey('ArrowLeft'), [['turn', 'left']]);
});

test("ArrowRight key calls turn('right')", () => {
  assert.deepEqual(callsForKey('ArrowRight'), [['turn', 'right']]);
});

test("turnLeft button calls turn('left')", () => {
  assert.deepEqual(callsForButton('turnLeft'), [['turn', 'left']]);
});

test("turnRight button calls turn('right')", () => {
  assert.deepEqual(callsForButton('turnRight'), [['turn', 'right']]);
});

test('ArrowLeft key and turnLeft button make the same action call', () => {
  assert.deepEqual(callsForButton('turnLeft'), callsForKey('ArrowLeft'));
  assert.notDeepEqual(callsForKey('ArrowLeft'), [], 'control: ArrowLeft makes a call, so the comparison is meaningful');
});

test('ArrowRight key and turnRight button make the same action call', () => {
  assert.deepEqual(callsForButton('turnRight'), callsForKey('ArrowRight'));
  assert.notDeepEqual(callsForKey('ArrowRight'), [], 'control: ArrowRight makes a call, so the comparison is meaningful');
});

test("'w' key calls walkForward()", () => {
  assert.deepEqual(callsForKey('w'), [['walkForward']]);
});

test('walkForward button calls walkForward()', () => {
  assert.deepEqual(callsForButton('walkForward'), [['walkForward']]);
});

test("'w' key and walkForward button make the same action call", () => {
  assert.deepEqual(callsForButton('walkForward'), callsForKey('w'));
  assert.notDeepEqual(callsForKey('w'), [], "control: 'w' makes a call, so the comparison is meaningful");
});

test("'s' key calls back()", () => {
  assert.deepEqual(callsForKey('s'), [['back']]);
});

test("'a' key calls sidestep('left')", () => {
  assert.deepEqual(callsForKey('a'), [['sidestep', 'left']]);
});

test("'d' key calls sidestep('right')", () => {
  assert.deepEqual(callsForKey('d'), [['sidestep', 'right']]);
});

test("'a' and 'd' keys sidestep in opposite directions", () => {
  const left = callsForKey('a');
  const right = callsForKey('d');
  assert.notDeepEqual(left, right, "'a' and 'd' make different sidestep calls");
  assert.deepEqual(left, [['sidestep', 'left']]);
  assert.deepEqual(right, [['sidestep', 'right']]);
});

test('keyboard and buttons on one input object drive the same actions in order', () => {
  const { actions, calls } = makeActions();
  const input = createInput(actions);

  input.keyDown('w');
  input.pressButton('walkForward');
  input.keyDown('ArrowLeft');
  input.pressButton('turnRight');
  input.keyDown('s');
  input.keyDown('d');

  assert.deepEqual(calls, [
    ['walkForward'],
    ['walkForward'],
    ['turn', 'left'],
    ['turn', 'right'],
    ['back'],
    ['sidestep', 'right'],
  ]);
});
