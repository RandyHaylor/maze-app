# Maze scene (module M2)

`src/maze-scene.js` builds a three.js scene for a maze. Status: implemented.

## Exports

- `buildMazeScene(maze)` takes a maze from `generateMaze` (module M1) and returns a three.js `Scene` that contains:
  - the walls,
  - a floor,
  - the exit square, which glows green so it can be seen.

## Example

```js
import { generateMaze } from './src/maze-grid.js';
import { buildMazeScene } from './src/maze-scene.js';

const scene = buildMazeScene(generateMaze(8)); // THREE.Scene
```

## Notes

- The scene has no lights and no camera; the page that uses it adds them.
- The grid size is not on the maze object, so `buildMazeScene` finds it by calling `maze.hasWall` until it throws a `RangeError`.

## Tests

```sh
npm test
```

- `test/maze-scene.test.js`: interface tests for this module.
