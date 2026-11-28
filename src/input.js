// Module M5 (input): maps arrow keys, W S A D and the on-screen buttons to the same actions.
// Interface: createInput(actions) -> { keyDown(key), pressButton(name) }
// Actions: turn(direction), walkForward(), back(), sidestep(direction); directions are 'left' | 'right'
//          (worker choice pending user confirmation).
// Keys: 'ArrowLeft' and 'ArrowRight' turn; 'w' walks forward; 's' goes back; 'a' and 'd' sidestep
//       (worker choice pending user confirmation).
// Buttons: 'turnLeft' and 'turnRight' turn; 'walkForward' walks forward (worker choice pending user confirmation).
// One input module serves both the keyboard and the phone buttons.
// No DOM or key-listener code belongs in this module.

// Hollow stub: exists and is reachable, returns placeholder values, does not implement the mapping yet.
export function createInput(actions) {
  return {
    keyDown(key) {
      return undefined;
    },
    pressButton(name) {
      return undefined;
    },
  };
}
