/**
 * Random scramble generator for 3x3 cube.
 * Generates WCA-style scrambles avoiding:
 * - Same move twice in a row (e.g. R R)
 * - Three consecutive moves on the same axis (e.g. R L R)
 */

const FACES = ['U', 'D', 'R', 'L', 'F', 'B'] as const;
const MODIFIERS = ['', "'", '2'] as const;

// Axis grouping: moves on the same axis
const AXIS: Record<string, number> = {
  U: 0, D: 0,
  R: 1, L: 1,
  F: 2, B: 2,
};

/**
 * Generate a random scramble string.
 * @param length Number of moves (default 20)
 */
export function generateScramble(length: number = 20): string {
  const moves: string[] = [];
  let lastFace = '';
  let lastAxis = -1;
  let secondLastAxis = -1;

  for (let i = 0; i < length; i++) {
    let face: string;
    do {
      face = FACES[Math.floor(Math.random() * FACES.length)];
    } while (
      face === lastFace || // no same face twice
      (AXIS[face] === lastAxis && AXIS[face] === secondLastAxis) // no 3 same-axis
    );

    const modifier = MODIFIERS[Math.floor(Math.random() * MODIFIERS.length)];
    moves.push(face + modifier);

    secondLastAxis = lastAxis;
    lastAxis = AXIS[face];
    lastFace = face;
  }

  return moves.join(' ');
}
