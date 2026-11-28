// Module M4 (view): turns a first-person camera from arrow-key and button input, and syncs it to the player.
// Interface: createView(camera) -> { turn(direction, deltaSeconds), sync(player) }
// Directions: 'left' | 'right' | 'up' | 'down' (worker choice pending user confirmation).
// Camera: an object with position { x, y, z } and rotation { x, y, z }, where rotation.y is yaw and
//         rotation.x is pitch (worker choice pending user confirmation).
// Player: { position: { x, y }, facing } as in module M3; facing is 'north' | 'east' | 'south' | 'west'.
// Pitch is clamped. No mouse input.
// No DOM or key-listener code belongs in this module.

// Worker choices pending user confirmation (see src/view.md).
const TURN_RATE = Math.PI / 2; // radians per second
const PITCH_LIMIT = 1.4; // radians, about 80 degrees either way
const CELL_SIZE = 1; // matches module M2 (maze scene)
const EYE_HEIGHT = 0.5; // half of module M2's wall height

// Yaw for each compass facing. Yaw 0 looks along -z (north); a positive yaw turns left.
const YAW_FOR_FACING = {
  north: 0,
  east: -Math.PI / 2,
  south: Math.PI,
  west: Math.PI / 2,
};

export function createView(camera) {
  return {
    turn(direction, deltaSeconds) {
      const step = TURN_RATE * deltaSeconds;
      switch (direction) {
        case 'left':
          camera.rotation.y += step;
          return undefined;
        case 'right':
          camera.rotation.y -= step;
          return undefined;
        case 'up':
          camera.rotation.x = clamp(camera.rotation.x + step, -PITCH_LIMIT, PITCH_LIMIT);
          return undefined;
        case 'down':
          camera.rotation.x = clamp(camera.rotation.x - step, -PITCH_LIMIT, PITCH_LIMIT);
          return undefined;
        default:
          throw new RangeError(`unknown turn direction: ${String(direction)}`);
      }
    },
    sync(player) {
      camera.position.x = player.position.x * CELL_SIZE;
      camera.position.y = EYE_HEIGHT;
      camera.position.z = player.position.y * CELL_SIZE;
      if (!(player.facing in YAW_FOR_FACING)) {
        throw new RangeError(`unknown facing: ${String(player.facing)}`);
      }
      camera.rotation.y = YAW_FOR_FACING[player.facing];
      return undefined;
    },
  };
}

function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}
