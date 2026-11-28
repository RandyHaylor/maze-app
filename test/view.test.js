// Interface tests for module M4 (view).
// Approved interface (summary from the planning brief): createView(camera) returns turn(direction, deltaSeconds)
// for left, right, up and down, and sync(player). Pitch is clamped. Arrow keys and buttons turn the view;
// no mouse input.
// Worker choices pending user confirmation: directions are the strings 'left' | 'right' | 'up' | 'down';
// the camera is an object with position { x, y, z } and rotation { x, y, z }, where rotation.y is yaw and
// rotation.x is pitch; the player is an object with position { x, y } and facing as in module M3.
// The pitch limit values are not given, so the clamp tests check that pitch stops changing, not a number.
// Which key or button calls turn is not tested here; this module only exposes turn.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createView } from '../src/view.js';

const EPSILON = 1e-9;
const TURN_SECONDS = 0.1;

// A camera with the same position and rotation fields as a three.js camera.
function makeCamera() {
  return {
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
  };
}

function yawOf(camera) {
  return camera.rotation.y;
}

function pitchOf(camera) {
  return camera.rotation.x;
}

function snapshotPose(camera) {
  return {
    position: { ...camera.position },
    yaw: camera.rotation.y,
    pitch: camera.rotation.x,
  };
}

function assertClose(actual, expected, message) {
  assert.ok(Number.isFinite(actual), `${message}: value ${String(actual)} is a finite number`);
  assert.ok(Math.abs(actual - expected) < EPSILON, `${message}: expected ${expected}, got ${actual}`);
}

// Turns the view many times in one direction, far beyond any clamp, so the pitch reaches its limit.
function turnFarInto(view, direction) {
  for (let i = 0; i < 1000; i += 1) {
    view.turn(direction, 1);
  }
}

test('createView(camera) returns an object with turn and sync functions', () => {
  const view = createView(makeCamera());
  assert.equal(typeof view, 'object');
  assert.notEqual(view, null);
  assert.equal(typeof view.turn, 'function');
  assert.equal(typeof view.sync, 'function');
});

test("turn('left') changes yaw and leaves pitch alone; the change is a real turn", () => {
  const camera = makeCamera();
  const view = createView(camera);
  const before = snapshotPose(camera);

  view.turn('left', TURN_SECONDS);

  assert.notEqual(yawOf(camera), before.yaw, "turn('left') changes yaw");
  assertClose(pitchOf(camera), before.pitch, "turn('left') leaves pitch unchanged");
});

test("turn('right') changes yaw in the opposite direction to turn('left')", () => {
  const leftCamera = makeCamera();
  createView(leftCamera).turn('left', TURN_SECONDS);
  const leftYaw = yawOf(leftCamera);

  const rightCamera = makeCamera();
  createView(rightCamera).turn('right', TURN_SECONDS);
  const rightYaw = yawOf(rightCamera);

  assert.notEqual(rightYaw, 0, "turn('right') changes yaw");
  assert.ok(leftYaw * rightYaw < 0, `left yaw ${leftYaw} and right yaw ${rightYaw} have opposite signs`);
});

test("turn('left') then turn('right') with the same deltaSeconds returns yaw to where it started", () => {
  const camera = makeCamera();
  const view = createView(camera);
  const startYaw = yawOf(camera);

  view.turn('left', TURN_SECONDS);
  assert.notEqual(yawOf(camera), startYaw, 'control: turn left changes yaw, so the round trip is meaningful');
  view.turn('right', TURN_SECONDS);

  assertClose(yawOf(camera), startYaw, 'yaw after left then right');
});

test("turn('up') changes pitch and leaves yaw alone; the change is a real turn", () => {
  const camera = makeCamera();
  const view = createView(camera);
  const before = snapshotPose(camera);

  view.turn('up', TURN_SECONDS);

  assert.notEqual(pitchOf(camera), before.pitch, "turn('up') changes pitch");
  assertClose(yawOf(camera), before.yaw, "turn('up') leaves yaw unchanged");
});

test("turn('down') changes pitch in the opposite direction to turn('up')", () => {
  const upCamera = makeCamera();
  createView(upCamera).turn('up', TURN_SECONDS);
  const upPitch = pitchOf(upCamera);

  const downCamera = makeCamera();
  createView(downCamera).turn('down', TURN_SECONDS);
  const downPitch = pitchOf(downCamera);

  assert.notEqual(downPitch, 0, "turn('down') changes pitch");
  assert.ok(upPitch * downPitch < 0, `up pitch ${upPitch} and down pitch ${downPitch} have opposite signs`);
});

test("turn('up') then turn('down') with the same deltaSeconds returns pitch to where it started", () => {
  const camera = makeCamera();
  const view = createView(camera);
  const startPitch = pitchOf(camera);

  view.turn('up', TURN_SECONDS);
  assert.notEqual(pitchOf(camera), startPitch, 'control: turn up changes pitch, so the round trip is meaningful');
  view.turn('down', TURN_SECONDS);

  assertClose(pitchOf(camera), startPitch, 'pitch after up then down');
});

test("turn('up') moves pitch in a finite range: pitch stops changing once it reaches its limit", () => {
  const camera = makeCamera();
  const view = createView(camera);

  view.turn('up', TURN_SECONDS);
  assert.notEqual(pitchOf(camera), 0, 'control: a small turn up changes pitch, so the clamp test is meaningful');

  turnFarInto(view, 'up');
  const atLimit = pitchOf(camera);
  assert.ok(Number.isFinite(atLimit), 'pitch after many up turns is a finite number');

  turnFarInto(view, 'up');
  assertClose(pitchOf(camera), atLimit, 'pitch after even more up turns does not change (clamped)');
});

test("turn('down') moves pitch in a finite range: pitch stops changing once it reaches its limit", () => {
  const camera = makeCamera();
  const view = createView(camera);

  view.turn('down', TURN_SECONDS);
  assert.notEqual(pitchOf(camera), 0, 'control: a small turn down changes pitch, so the clamp test is meaningful');

  turnFarInto(view, 'down');
  const atLimit = pitchOf(camera);
  assert.ok(Number.isFinite(atLimit), 'pitch after many down turns is a finite number');

  turnFarInto(view, 'down');
  assertClose(pitchOf(camera), atLimit, 'pitch after even more down turns does not change (clamped)');
});

test('turning yaw never changes the camera position', () => {
  const camera = makeCamera();
  const view = createView(camera);
  const startPosition = { ...camera.position };
  const startYaw = yawOf(camera);

  view.turn('left', TURN_SECONDS);
  assert.notEqual(yawOf(camera), startYaw, 'control: turn left changes yaw, so the position check is meaningful');
  view.turn('right', TURN_SECONDS);
  view.turn('up', TURN_SECONDS);
  view.turn('down', TURN_SECONDS);

  assert.deepEqual(camera.position, startPosition, 'turning leaves the camera position unchanged');
});

test('sync(player) moves the camera to the player cell: a different cell gives a different camera position', () => {
  const camera = makeCamera();
  const view = createView(camera);
  const startPosition = { ...camera.position };

  view.sync({ position: { x: 3, y: 4 }, facing: 'north' });
  const movedPosition = { ...camera.position };
  assert.notDeepEqual(movedPosition, startPosition, 'sync to cell (3, 4) moves the camera');

  view.sync({ position: { x: 0, y: 0 }, facing: 'north' });
  const otherPosition = { ...camera.position };
  assert.notDeepEqual(otherPosition, movedPosition, 'sync to cell (0, 0) gives a different camera position');

  view.sync({ position: { x: 3, y: 4 }, facing: 'north' });
  assert.deepEqual(camera.position, movedPosition, 'sync back to cell (3, 4) gives the same camera position as before');
});

test('sync(player) turns the camera to the player facing: a different facing gives a different yaw', () => {
  const camera = makeCamera();
  const view = createView(camera);

  view.sync({ position: { x: 2, y: 2 }, facing: 'north' });
  const northYaw = yawOf(camera);

  view.sync({ position: { x: 2, y: 2 }, facing: 'east' });
  const eastYaw = yawOf(camera);
  assert.notEqual(eastYaw, northYaw, 'facing east gives a different yaw from facing north');

  view.sync({ position: { x: 2, y: 2 }, facing: 'north' });
  assertClose(yawOf(camera), northYaw, 'facing north again gives the same yaw as before');
});

test('sync(player) with the same player twice gives the same camera pose', () => {
  const camera = makeCamera();
  const view = createView(camera);
  const player = { position: { x: 5, y: 1 }, facing: 'west' };

  view.sync(player);
  const first = snapshotPose(camera);
  assert.notDeepEqual(first.position, { x: 0, y: 0, z: 0 }, 'control: sync moves the camera, so the repeat check is meaningful');
  view.sync(player);

  assert.deepEqual(camera.position, first.position, 'camera position is the same after a second sync');
  assertClose(yawOf(camera), first.yaw, 'camera yaw is the same after a second sync');
});

test('the view takes no mouse input: creating and turning it adds no mouse or pointer listeners', () => {
  const added = [];
  const originalGlobal = globalThis.addEventListener;
  const hadDocument = 'document' in globalThis;
  const originalDocument = globalThis.document;

  const spy = (type) => {
    added.push(String(type));
  };
  globalThis.addEventListener = spy;
  if (hadDocument && originalDocument) {
    originalDocument.addEventListener = spy;
  }

  try {
    const camera = makeCamera();
    const view = createView(camera);
    view.turn('left', TURN_SECONDS);
    assert.notEqual(yawOf(camera), 0, 'control: turn left changes yaw, so the no-mouse check is meaningful');
    view.turn('up', TURN_SECONDS);
    view.sync({ position: { x: 1, y: 1 }, facing: 'south' });
  } finally {
    globalThis.addEventListener = originalGlobal;
    if (hadDocument && originalDocument) {
      delete originalDocument.addEventListener;
    }
  }

  const mouseLike = added.filter((type) => /^(mouse|pointer|wheel)/.test(type));
  assert.deepEqual(mouseLike, [], 'no mouse, pointer or wheel listeners are added');
});
