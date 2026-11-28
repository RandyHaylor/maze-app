# Win (module M6)

`src/win.js` reports whether the player has reached the maze exit. It has no 3D or rendering code.

**Status: implemented.** The interface tests in `test/win.test.js` pass.

## Exports

- `createWinCheck(maze)` returns a `check(player)` function:
  - `check(player)` returns `true` when `player.position` is the maze exit square (`maze.exit`), otherwise `false`.
  - `player.position` is `{ x, y }` (the M3 player shape).
  - `maze.exit` is `{ x, y }` (the M1 maze shape).

The "you win" message is page behaviour and is not part of this module.

Worker choices pending user confirmation: the player is read as `player.position = { x, y }`; `check(player)` returns `false` off the exit square.

## Tests

```sh
npm test
```

- `test/win.test.js`: interface tests, run against a hand-built maze object.
