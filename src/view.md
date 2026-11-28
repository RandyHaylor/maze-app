# View (module M4)

`src/view.js` turns a first-person camera from arrow-key and button input, and syncs it to the player.

**Status: stub.** `src/view.js` is a hollow placeholder that exports the functions below and returns placeholder values. The interface tests in `test/view.test.js` fail against it. The behaviour is implemented in the build task, not here.

## Exports

- `createView(camera)` returns a view object:
  - `turn(direction, deltaSeconds)`: turns the camera. `direction` is `'left' | 'right' | 'up' | 'down'`.
    - `left` and `right` change yaw, and `up` and `down` change pitch.
    - `left` then `right` with the same `deltaSeconds` returns yaw to where it started; `up` then `down` does the same for pitch.
    - Pitch is clamped: after many `up` (or `down`) turns, pitch stops changing.
  - `sync(player)`: moves and turns the camera to match the player. The camera position changes with the player's cell, and the camera yaw changes with the player's facing.

## Notes

- No mouse input. The module adds no mouse, pointer or wheel listeners.
- Arrow keys and buttons turn the view by calling `turn`. The module itself does not listen for keys or buttons.

## Worker choices pending user confirmation

- Directions are the strings `'left' | 'right' | 'up' | 'down'`.
- The camera has `position { x, y, z }` and `rotation { x, y, z }`, where `rotation.y` is yaw and `rotation.x` is pitch.
- The player has `position { x, y }` and `facing`, the same shape as module M3.
- The pitch limit values are not given, so the tests check that pitch stops changing rather than a number.

## Tests

```sh
npm test
```

- `test/view.test.js`: interface tests for this module. Run them with `node --test test/view.test.js` to see only these.
