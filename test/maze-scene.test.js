// Interface tests for M2 maze scene (src/maze-scene.js).
// Uses the real M1 maze (src/maze-grid.js) and the real three.js package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { generateMaze } from '../src/maze-grid.js';
import { buildMazeScene } from '../src/maze-scene.js';

const SIZE = 4;

function meshesOf(scene) {
  const meshes = [];
  scene.traverse((object) => {
    if (object.isMesh) meshes.push(object);
  });
  return meshes;
}

// A material glows green when its emissive colour is green-dominant and lit.
function glowsGreen(mesh) {
  const { emissive, emissiveIntensity } = mesh.material;
  return emissiveIntensity > 0 && emissive.g > 0 && emissive.g > emissive.r && emissive.g > emissive.b;
}

test('buildMazeScene(maze) returns a three.js Scene', () => {
  const scene = buildMazeScene(generateMaze(SIZE));
  assert.ok(scene instanceof THREE.Scene, 'expected a THREE.Scene');
});

test('the scene contains a floor: a flat plane mesh', () => {
  const scene = buildMazeScene(generateMaze(SIZE));
  const floors = meshesOf(scene).filter((mesh) => mesh.geometry instanceof THREE.PlaneGeometry);
  assert.ok(floors.length >= 1, 'expected at least one PlaneGeometry mesh for the floor');
});

test('the scene contains walls: meshes that are neither the floor nor the exit', () => {
  const scene = buildMazeScene(generateMaze(SIZE));
  const walls = meshesOf(scene).filter(
    (mesh) => !(mesh.geometry instanceof THREE.PlaneGeometry) && !glowsGreen(mesh),
  );
  assert.ok(walls.length > 0, 'expected wall meshes in the scene');
});

test('the exit square is a single mesh that glows green', () => {
  const scene = buildMazeScene(generateMaze(SIZE));
  const greenMeshes = meshesOf(scene).filter(glowsGreen);
  assert.equal(greenMeshes.length, 1, 'expected exactly one green-glowing exit mesh');
});

test('buildMazeScene(maze) works for the default 12 by 12 maze', () => {
  const scene = buildMazeScene(generateMaze());
  assert.ok(scene instanceof THREE.Scene, 'expected a THREE.Scene');
  assert.equal(meshesOf(scene).filter(glowsGreen).length, 1);
});
