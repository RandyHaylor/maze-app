# Player (module M3)

`src/player.js` is a first-person player that moves one cell at a time through a maze. It has no 3D or rendering code.

**Status: implemented.** The interface tests in `test/player.test.js` pass.

## Exports

- `createPlayer(maze)` returns a new player object:
  - `position`: `{ x, y }`, the player's cell.
  - `facing`: `'north' | 'east' | 'south' | 'west'`.
  - `walk(direction)`: moves the player one cell unless a wall blocks it.
    - `direction` is `'forward' | 'back' | 'left' | 'right'`, relative to `facing`.

Walls come from `maze.hasWall(cell, direction)`, the same interface as `src/maze-grid.js`. A wall stops the player; the player cannot go through it.

- The player starts at `maze.start`, facing `'north'`. This module has no turn operation, so `facing` stays `'north'`.
- An unknown walk direction throws `RangeError`.

Worker choices pending user confirmation: the player is the returned object's `walk` method; walk directions are relative to facing; sidestep is `'left'` and `'right'`.

## Tests

```sh
npm test
```

- `test/player.test.js`: interface tests, run against a hand-built maze object.
