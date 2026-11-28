// Module M4 (view): turns a first-person camera from arrow-key and button input, and syncs it to the player.
// Interface: createView(camera) -> { turn(direction, deltaSeconds), sync(player) }
// Directions: 'left' | 'right' | 'up' | 'down' (VERIFY WITH USER: exact direction names).
// Camera: an object with position { x, y, z } and rotation { x, y, z } (VERIFY WITH USER: camera shape).
// Pitch is clamped. No mouse input.
// No DOM or key-listener code belongs in this module.
//
// STUB: placeholder only. The behaviour is implemented in the build task, not here.

export function createView(camera) {
  return {
    turn(direction, deltaSeconds) {
      return undefined;
    },
    sync(player) {
      return undefined;
    },
  };
}
