# Maze scene (module M2)

`src/maze-scene.js` builds a three.js scene for a maze. Status: placeholder stub. `buildMazeScene` returns `null` until the build task implements it.

## Exports

- `buildMazeScene(maze)` takes a maze from `generateMaze` (module M1) and returns a three.js `Scene` that contains:
  - the walls,
  - a floor,
  - the exit square, which glows green so it can be seen.

## Example

```js
import { generateMaze } from './src/maze-grid.js';
import { buildMazeScene } from './src/maze-scene.js';

const scene = buildMazeScene(generateMaze(8)); // THREE.Scene once implemented; null for now
```

## Tests

```sh
npm test
```

- `test/maze-scene.test.js`: interface tests. They fail against the stub until M2 is built.
