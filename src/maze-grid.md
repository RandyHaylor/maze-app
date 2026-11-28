# Maze grid (module M1)

`src/maze-grid.js` generates a random perfect maze (every cell reachable, no loops) on a square grid. It has no 3D or rendering code.

## Exports

- `generateMaze(size = 12)` returns a new maze object:
  - `start`: `{ x, y }`, a random cell.
  - `exit`: `{ x, y }`, a different random cell.
  - `hasWall(cell, direction)`: returns `true` or `false`.
    - `cell` is `{ x, y }` with `0 <= x < size` and `0 <= y < size`. Anything else throws `RangeError`.
    - `direction` is `'north' | 'east' | 'south' | 'west'`. Any other value throws `RangeError`.
    - Outer border walls return `true`.

Cell coordinates: `x` runs west to east, `y` runs north to south, `(0, 0)` is the north-west corner.

## Example

```js
import { generateMaze } from './src/maze-grid.js';

const maze = generateMaze(); // 12 by 12
console.log(maze.start, maze.exit);
console.log(maze.hasWall({ x: 0, y: 0 }, 'north')); // true (outer border)
```

## Tests

```sh
npm test
```

- `test/maze-grid.test.js`: interface tests.
- `test/maze-grid-structure.test.js`: connectivity, symmetric walls, closed border, no loops, error cases.
