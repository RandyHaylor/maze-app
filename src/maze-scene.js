// Module M2 (maze scene): builds a three.js scene of a maze from the M1 maze grid.
// Interface: buildMazeScene(maze) -> THREE.Scene
//   maze: the object returned by generateMaze() in src/maze-grid.js,
//         { start, exit, hasWall(cell, direction) }.
// The scene holds a floor (one flat plane), the walls (boxes) and the exit square
// (one flat square with a green emissive glow). Lights and cameras are not added here.
// The grid size is not on the maze object, so it is found by probing hasWall
// (it throws a RangeError for a cell outside the grid).

import * as THREE from 'three';

const CELL_SIZE = 1;
const WALL_HEIGHT = 1;
const WALL_THICKNESS = 0.1;
const EXIT_LIFT = 0.01;
const EXIT_GLOW_COLOUR = 0x00ff00;

// Returns n, the side of the square grid: the first x for which hasWall throws.
function gridSizeOf(maze) {
  for (let x = 0; ; x += 1) {
    try {
      maze.hasWall({ x, y: 0 }, 'north');
    } catch (error) {
      if (error instanceof RangeError) return x;
      throw error;
    }
  }
}

// Centre of a cell in scene coordinates; the whole maze is centred on the origin.
function cellCentre(cell, size) {
  const offset = (size - 1) / 2;
  return {
    x: (cell.x - offset) * CELL_SIZE,
    z: (cell.y - offset) * CELL_SIZE,
  };
}

function addFloor(scene, size) {
  const extent = size * CELL_SIZE;
  const geometry = new THREE.PlaneGeometry(extent, extent);
  const material = new THREE.MeshStandardMaterial({ color: 0xd8d2c4 });
  const floor = new THREE.Mesh(geometry, material);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
}

function addExit(scene, exit, size) {
  const { x, z } = cellCentre(exit, size);
  const geometry = new THREE.PlaneGeometry(CELL_SIZE, CELL_SIZE);
  const material = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: EXIT_GLOW_COLOUR,
    emissiveIntensity: 1,
  });
  const square = new THREE.Mesh(geometry, material);
  square.rotation.x = -Math.PI / 2;
  square.position.set(x, EXIT_LIFT, z);
  scene.add(square);
}

// Adds one wall box across the edge between a cell and its neighbour.
// A wall box is lengthened by the thickness so that corners are closed.
function addWall(scene, centreX, centreZ, alongX) {
  const length = CELL_SIZE + WALL_THICKNESS;
  const geometry = alongX
    ? new THREE.BoxGeometry(length, WALL_HEIGHT, WALL_THICKNESS)
    : new THREE.BoxGeometry(WALL_THICKNESS, WALL_HEIGHT, length);
  const material = new THREE.MeshStandardMaterial({ color: 0x6b5b4b });
  const wall = new THREE.Mesh(geometry, material);
  wall.position.set(centreX, WALL_HEIGHT / 2, centreZ);
  scene.add(wall);
}

// Each wall between two cells is seen from both cells, so only the north and west
// walls of every cell are drawn, plus the east walls of the last column and the
// south walls of the last row (the outer border). Each edge is drawn exactly once.
function addWalls(scene, maze, size) {
  const half = CELL_SIZE / 2;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const cell = { x, y };
      const { x: cx, z: cz } = cellCentre(cell, size);
      if (maze.hasWall(cell, 'north')) addWall(scene, cx, cz - half, true);
      if (maze.hasWall(cell, 'west')) addWall(scene, cx - half, cz, false);
      if (x === size - 1 && maze.hasWall(cell, 'east')) addWall(scene, cx + half, cz, false);
      if (y === size - 1 && maze.hasWall(cell, 'south')) addWall(scene, cx, cz + half, true);
    }
  }
}

export function buildMazeScene(maze) {
  const size = gridSizeOf(maze);
  const scene = new THREE.Scene();
  addFloor(scene, size);
  addWalls(scene, maze, size);
  addExit(scene, maze.exit, size);
  return scene;
}
