// Module M5 (input): maps arrow keys, W S A D and the on-screen buttons to the same actions.
// Interface: createInput(actions) -> { keyDown(key), pressButton(name) }
// Actions: turn(direction), walkForward(), back(), sidestep(direction); directions are 'left' | 'right'
//          (worker choice pending user confirmation).
// Keys: 'ArrowLeft' and 'ArrowRight' turn; 'w' walks forward; 's' goes back; 'a' and 'd' sidestep
//       (worker choice pending user confirmation).
// Buttons: 'turnLeft' and 'turnRight' turn; 'walkForward' walks forward (worker choice pending user confirmation).
// One input module serves both the keyboard and the phone buttons.
// No DOM or key-listener code belongs in this module.

// Each keyboard key and on-screen button name maps to the action it triggers.
// Both key and button names share this table, so each pair drives the same action call.
const BINDINGS = {
  ArrowLeft: (actions) => actions.turn('left'),
  turnLeft: (actions) => actions.turn('left'),
  ArrowRight: (actions) => actions.turn('right'),
  turnRight: (actions) => actions.turn('right'),
  w: (actions) => actions.walkForward(),
  walkForward: (actions) => actions.walkForward(),
  s: (actions) => actions.back(),
  a: (actions) => actions.sidestep('left'),
  d: (actions) => actions.sidestep('right'),
};

// Runs the action bound to a name. Unmapped names do nothing.
function runBinding(actions, name) {
  if (Object.prototype.hasOwnProperty.call(BINDINGS, name)) {
    BINDINGS[name](actions);
  }
}

export function createInput(actions) {
  return {
    keyDown(key) {
      runBinding(actions, key);
    },
    pressButton(name) {
      runBinding(actions, name);
    },
  };
}
