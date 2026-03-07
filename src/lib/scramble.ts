// WCA-style 3x3 scramble generator

const FACES = ['U', 'D', 'F', 'B', 'R', 'L'] as const;
const MODS = ['', "'", '2'] as const;

// Axis groups: moves on the same axis are redundant back-to-back
const AXIS: Record<string, number> = {
  U: 0, D: 0,
  F: 1, B: 1,
  R: 2, L: 2,
};

export function generateScramble(length: 15 | 20 | 25 = 20): string {
  const moves: string[] = [];
  let lastFace = '';
  let secondLastFace = '';

  while (moves.length < length) {
    const face = FACES[Math.floor(Math.random() * FACES.length)];

    // Skip same face as last move
    if (face === lastFace) continue;

    // Skip if same axis as last two moves (e.g. U D U is redundant)
    if (
      lastFace &&
      secondLastFace &&
      AXIS[face] === AXIS[lastFace] &&
      AXIS[face] === AXIS[secondLastFace]
    ) continue;

    // Skip opposite face on same axis consecutively only if needed
    // (U D is fine, but U D U is caught above)
    const mod = MODS[Math.floor(Math.random() * MODS.length)];
    moves.push(face + mod);
    secondLastFace = lastFace;
    lastFace = face;
  }

  return moves.join(' ');
}
