# Input (module M5)

`src/input.js` maps arrow keys, W S A D and the on-screen buttons to the same actions. One input module serves both the keyboard and the phone buttons.

**Status: hollow stub.** `src/input.js` exists and exports `createInput`, which returns placeholder values. The interface tests in `test/input.test.js` fail until the module is built.

## Exports

- `createInput(actions)` returns an input object:
  - `keyDown(key)`: handles a keyboard key.
  - `pressButton(name)`: handles an on-screen button.
- `actions` is an object with `turn(direction)`, `walkForward()`, `back()` and `sidestep(direction)`.

## Mapping

- Turn: `ArrowLeft` and `turnLeft` call `turn('left')`; `ArrowRight` and `turnRight` call `turn('right')`.
- Walk forward: `w` and `walkForward` call `walkForward()`.
- Back: `s` calls `back()`.
- Sidestep: `a` calls `sidestep('left')`; `d` calls `sidestep('right')`.

## Worker choices pending user confirmation

- The input object has `keyDown(key)` and `pressButton(name)`.
- Directions are the strings `'left'` and `'right'`.
- Key values are `'ArrowLeft'`, `'ArrowRight'`, `'w'`, `'s'`, `'a'`, `'d'`.
- Button names are `'turnLeft'`, `'turnRight'`, `'walkForward'`.
- Not covered by the tests, because the task brief does not say: `ArrowUp`, `ArrowDown`, uppercase `W`, whether `turn` receives `deltaSeconds`, and unmapped keys or buttons.

## Tests

```sh
node --test test/input.test.js
```

- `test/input.test.js`: interface tests for this module. Run `npm test` to run the whole suite.
