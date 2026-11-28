// Hollow stub for module M1 (maze grid). Placeholder only; the build task implements generation.
// Interface: generateMaze(size = 12) -> { start, exit, hasWall(cell, direction) }
// Cell: { x, y }. Direction: 'north' | 'east' | 'south' | 'west'.
// Cell shape and direction names are worker choices, listed as open items.

export function generateMaze(size = 12) {
  return {
    start: null,
    exit: null,
    hasWall(cell, direction) {
      return false;
    },
  };
}
