// Module M6 (win): reports whether the player has reached the maze exit.
// Interface: createWinCheck(maze) -> check(player) -> boolean (true when the player is on the exit square).
// Player shape: player.position = { x, y } (the M3 player shape; worker choice pending user confirmation).
// Maze shape: maze.exit = { x, y } (the M1 maze shape).
// No 3D or rendering code belongs in this module; the "you win" message is page behaviour, not this module's.

// Returns a check function bound to the maze's exit square.
export function createWinCheck(maze) {
  const exit = { x: maze.exit.x, y: maze.exit.y };

  return function check(player) {
    return player.position.x === exit.x && player.position.y === exit.y;
  };
}
