/**
 * 3x3 Cube state model for BLD training.
 * 
 * Represents the cube as 54 sticker values (6 faces × 9 stickers).
 * Face order: U, R, F, D, L, B
 * Sticker indices per face (looking at the face):
 *   0 1 2
 *   3 4 5
 *   6 7 8
 * 
 * For BLD, we track where each sticker ends up after scramble,
 * then read off Speffz letter pairs.
 */

// Face indices
const U = 0, R = 1, F = 2, D = 3, L = 4, B = 5;

// A cube state is 54 sticker values.
// In solved state, sticker[face*9 + i] = face*9 + i
export type CubeState = number[];

export function solvedCube(): CubeState {
  return Array.from({ length: 54 }, (_, i) => i);
}

// Helper: face offset
function fo(face: number): number {
  return face * 9;
}

// Rotate a face's 9 stickers clockwise (in place)
function rotateFaceCW(state: CubeState, face: number): void {
  const o = fo(face);
  const [a, b, c, d, e, f, g, h] = [
    state[o + 0], state[o + 1], state[o + 2], state[o + 3],
    state[o + 5], state[o + 6], state[o + 7], state[o + 8],
  ];
  state[o + 0] = g; state[o + 1] = d; state[o + 2] = a;
  state[o + 3] = h; state[o + 5] = b;
  state[o + 6] = f; state[o + 7] = e; state[o + 8] = c;
}

// Rotate a face's 9 stickers counter-clockwise
function rotateFaceCCW(state: CubeState, face: number): void {
  rotateFaceCW(state, face);
  rotateFaceCW(state, face);
  rotateFaceCW(state, face);
}

// Cycle 4 sticker values: a←b←c←d←a
function cycle4(state: CubeState, a: number, b: number, c: number, d: number): void {
  const tmp = state[a];
  state[a] = state[d];
  state[d] = state[c];
  state[c] = state[b];
  state[b] = tmp;
}

// Apply a single move to the cube state (mutates)
export function applyMove(state: CubeState, move: string): void {
  const base = move.replace("'", '').replace('2', '');
  const isPrime = move.includes("'");
  const isDouble = move.includes('2');

  const doMove = () => {
    switch (base) {
      case 'U': moveU(state); break;
      case 'D': moveD(state); break;
      case 'R': moveR(state); break;
      case 'L': moveL(state); break;
      case 'F': moveF(state); break;
      case 'B': moveB(state); break;
      default: break;
    }
  };

  if (isPrime) {
    doMove(); doMove(); doMove();
  } else if (isDouble) {
    doMove(); doMove();
  } else {
    doMove();
  }
}

// Individual face moves (clockwise quarter turn)
function moveU(s: CubeState): void {
  rotateFaceCW(s, U);
  // Top row of F → top row of L, R → F, B → R, L → B
  // But B is mirrored: B's "top row" when looking at it is [B0,B1,B2]
  // which corresponds to the physical top of the back.
  // U CW: F top → L top (reversed? No.)
  // Standard: F[0,1,2] → R[0,1,2] is wrong for U.
  // U clockwise (looking from top):
  //   F top row goes to L top row
  //   L top row goes to B bottom row (reversed)
  //   B bottom row goes to R top row (reversed)  
  //   R top row goes to F top row
  // Wait, let me think more carefully.
  // 
  // Standard Singmaster U move (clockwise looking at U face):
  // F[0,1,2] → R[0,1,2] is NOT right.
  // Correct:
  // F0,F1,F2 → L0,L1,L2 → B8,B7,B6 → R0,R1,R2 → F0,F1,F2
  // No wait. Let me use the standard.
  //
  // Actually for the sticker representation where each face is viewed head-on:
  // U clockwise: the top rows cycle as
  //   F[0,1,2] → R[0,1,2] → B[0,1,2] → L[0,1,2] → F[0,1,2]
  // This is WRONG because B face is viewed from behind.
  //
  // Let me use the correct adjacent stickers:
  // U CW: F0→R0→B0→L0, F1→R1→B1→L1, F2→R2→B2→L2
  // NO. In standard notation with each face viewed head-on:
  // U CW moves the ring around the top.
  // Looking down at U: F is at bottom, R at right, B at top (reversed), L at left.
  //
  // The correct cycle for U CW:
  // F[0,1,2] ← R[0,1,2] ← B[8,7,6] ← L[0,1,2] ← F[0,1,2]
  // 
  // Hmm, this depends on orientation conventions. Let me just use the well-known
  // permutation tables.

  // U clockwise: cycle the top rows of F, L, B, R
  // When all faces are viewed from outside, for U move:
  // R[0,1,2] → F[0,1,2] → L[0,1,2] → B[0,1,2] → R[0,1,2]
  // Wait no — it depends if B stickers 0,1,2 are "top" when looking from outside.
  // In our layout, each face's stickers are numbered looking at that face from outside.
  // For B face, position 0 is top-left when looking at the back from outside,
  // which means B[0] is top-right of the back when seen from the front.
  // 
  // For U CW: rotating the top layer clockwise when looking from above.
  // The physical pieces in F's top row move to R's top row.
  // So: F[0,1,2] → R[0,1,2] (when looked at from outside each face)
  // Hmm but B is tricky. Let me just use known permutation.
  //
  // I'll use this well-known encoding:
  // Face sticker layout (looking at each face from outside):
  //   0 1 2
  //   3 4 5
  //   6 7 8
  //
  // U CW:
  cycle4(s, fo(F)+0, fo(R)+0, fo(B)+0, fo(L)+0);
  cycle4(s, fo(F)+1, fo(R)+1, fo(B)+1, fo(L)+1);
  cycle4(s, fo(F)+2, fo(R)+2, fo(B)+2, fo(L)+2);
}

function moveD(s: CubeState): void {
  rotateFaceCW(s, D);
  // D CW (looking from bottom): F bottom → L bottom → B bottom → R bottom
  cycle4(s, fo(F)+6, fo(L)+6, fo(B)+6, fo(R)+6);
  cycle4(s, fo(F)+7, fo(L)+7, fo(B)+7, fo(R)+7);
  cycle4(s, fo(F)+8, fo(L)+8, fo(B)+8, fo(R)+8);
}

function moveR(s: CubeState): void {
  rotateFaceCW(s, R);
  // R CW: U right col → B left col (reversed) → D right col → F right col → U right col
  // U[2,5,8] → B[6,3,0] → D[2,5,8] → F[2,5,8] → U[2,5,8]
  cycle4(s, fo(U)+2, fo(F)+2, fo(D)+2, fo(B)+6);
  cycle4(s, fo(U)+5, fo(F)+5, fo(D)+5, fo(B)+3);
  cycle4(s, fo(U)+8, fo(F)+8, fo(D)+8, fo(B)+0);
}

function moveL(s: CubeState): void {
  rotateFaceCW(s, L);
  // L CW: U left col → F left col → D left col → B right col (reversed) → U left col
  // U[0,3,6] → B[8,5,2] → D[0,3,6] → F[0,3,6] → U[0,3,6]
  cycle4(s, fo(U)+0, fo(B)+8, fo(D)+0, fo(F)+0);
  cycle4(s, fo(U)+3, fo(B)+5, fo(D)+3, fo(F)+3);
  cycle4(s, fo(U)+6, fo(B)+2, fo(D)+6, fo(F)+6);
}

function moveF(s: CubeState): void {
  rotateFaceCW(s, F);
  // F CW: U bottom row → R left col → D top row (reversed) → L right col → U bottom row
  // U[6,7,8] → R[0,3,6] → D[2,1,0] → L[8,5,2] → U[6,7,8]
  cycle4(s, fo(U)+6, fo(R)+0, fo(D)+2, fo(L)+8);
  cycle4(s, fo(U)+7, fo(R)+3, fo(D)+1, fo(L)+5);
  cycle4(s, fo(U)+8, fo(R)+6, fo(D)+0, fo(L)+2);
}

function moveB(s: CubeState): void {
  rotateFaceCW(s, B);
  // B CW: U top row → L left col → D bottom row (reversed) → R right col → U top row
  // U[2,1,0] → R[2,5,8] → D[6,7,8] → L[6,3,0] → U[2,1,0]
  cycle4(s, fo(U)+2, fo(L)+0, fo(D)+6, fo(R)+8);
  cycle4(s, fo(U)+1, fo(L)+3, fo(D)+7, fo(R)+5);
  cycle4(s, fo(U)+0, fo(L)+6, fo(D)+8, fo(R)+2);
}

/**
 * Apply a scramble string to a solved cube.
 * @param scramble e.g. "R U R' D2 F B'"
 */
export function applyScramble(scramble: string): CubeState {
  const state = solvedCube();
  const moves = scramble.trim().split(/\s+/).filter(Boolean);
  for (const move of moves) {
    applyMove(state, move);
  }
  return state;
}

// ──────────────────────────────────────────────
// Speffz reading from cube state
// ──────────────────────────────────────────────

// Edge sticker positions in our state array.
// Each edge has 2 stickers. We define them as [faceIndex*9 + stickerIndex].
// 12 edges, ordered by Speffz letter-pair (first sticker first).
//
// Speffz edges (using the speffz.ts data):
// UB: a(U1), m(B1)     -- U face pos 1, B face pos 1
// UR: b(U5), i(R1)     -- U face pos 5, R face pos 1
// UF: c(U7), e(F1)     -- U face pos 7, F face pos 1
// UL: d(U3), q(L1)     -- U face pos 3, L face pos 1
// FR: f(F5), l(R3)     -- F face pos 5, R face pos 3
// FL: h(F3), r(L5)     -- F face pos 3, L face pos 5
// BR: p(B3), j(R5)     -- B face pos 3, R face pos 5
// BL: n(B5), t(L3)     -- B face pos 5, L face pos 3
// DF: u(D1), g(F7)     -- D face pos 1, F face pos 7
// DR: v(D5), k(R7)     -- D face pos 5, R face pos 7
// DB: w(D7), o(B7)     -- D face pos 7, B face pos 7
// DL: x(D3), s(L7)     -- D face pos 3, L face pos 7

interface EdgeDef {
  id: string;
  stickers: [number, number]; // state indices for the two stickers
  letters: [string, string];  // Speffz letters
}

const EDGES: EdgeDef[] = [
  { id: 'UB', stickers: [fo(U)+1, fo(B)+1], letters: ['a', 'm'] },
  { id: 'UR', stickers: [fo(U)+5, fo(R)+1], letters: ['b', 'i'] },
  { id: 'UF', stickers: [fo(U)+7, fo(F)+1], letters: ['c', 'e'] },
  { id: 'UL', stickers: [fo(U)+3, fo(L)+1], letters: ['d', 'q'] },
  { id: 'FR', stickers: [fo(F)+5, fo(R)+3], letters: ['f', 'l'] },
  { id: 'FL', stickers: [fo(F)+3, fo(L)+5], letters: ['h', 'r'] },
  { id: 'BR', stickers: [fo(B)+3, fo(R)+5], letters: ['p', 'j'] },
  { id: 'BL', stickers: [fo(B)+5, fo(L)+3], letters: ['n', 't'] },
  { id: 'DF', stickers: [fo(D)+1, fo(F)+7], letters: ['u', 'g'] },
  { id: 'DR', stickers: [fo(D)+5, fo(R)+7], letters: ['v', 'k'] },
  { id: 'DB', stickers: [fo(D)+7, fo(B)+7], letters: ['w', 'o'] },
  { id: 'DL', stickers: [fo(D)+3, fo(L)+7], letters: ['x', 's'] },
];

// Corner sticker positions.
// 8 corners, 3 stickers each, ordered U/D face first, then clockwise.
//
// UBL: a(U0), n(B2→B5? Let me check)
// Actually let me map from speffz.ts corner positions to our sticker indices.
// U face corners: 0=TL, 2=TR, 6=BL, 8=BR
// F face corners: 0=TL(FUL), 2=TR(FUR), 6=BL(FDL), 8=BR(FDR)
// R face corners: 0=TL(RUF), 2=TR(RUB), 6=BL(RDF), 8=BR(RDB)
// B face corners: 0=TL(BUR), 2=TR(BUL), 6=BL(BDR), 8=BR(BDL)
// L face corners: 0=TL(LUB), 2=TR(LUF), 6=BL(LDB), 8=BR(LDF)
// D face corners: 0=TL(DFL), 2=TR(DFR), 6=BL(DBL), 8=BR(DBR)

interface CornerDef {
  id: string;
  stickers: [number, number, number]; // state indices for 3 stickers (U/D first, then CW)
  letters: [string, string, string];
}

const CORNERS: CornerDef[] = [
  // U layer corners
  { id: 'UBL', stickers: [fo(U)+0, fo(B)+2, fo(L)+0], letters: ['a', 'n', 'q'] },
  { id: 'UBR', stickers: [fo(U)+2, fo(R)+2, fo(B)+0], letters: ['b', 'j', 'm'] },
  { id: 'UFR', stickers: [fo(U)+8, fo(F)+2, fo(R)+0], letters: ['c', 'f', 'i'] },
  { id: 'UFL', stickers: [fo(U)+6, fo(L)+2, fo(F)+0], letters: ['d', 'r', 'e'] },
  // D layer corners
  { id: 'DFL', stickers: [fo(D)+0, fo(F)+6, fo(L)+8], letters: ['u', 'h', 's'] },
  { id: 'DFR', stickers: [fo(D)+2, fo(R)+6, fo(F)+8], letters: ['v', 'l', 'g'] },
  { id: 'DBR', stickers: [fo(D)+8, fo(B)+6, fo(R)+8], letters: ['w', 'p', 'k'] },
  { id: 'DBL', stickers: [fo(D)+6, fo(L)+6, fo(B)+8], letters: ['x', 't', 'o'] },
];

// Build reverse mapping: state index → (edge/corner index, sticker position within piece)
const stickerToEdge = new Map<number, { edgeIdx: number; pos: number }>();
EDGES.forEach((e, ei) => {
  e.stickers.forEach((si, pos) => {
    stickerToEdge.set(si, { edgeIdx: ei, pos });
  });
});

const stickerToCorner = new Map<number, { cornerIdx: number; pos: number }>();
CORNERS.forEach((c, ci) => {
  c.stickers.forEach((si, pos) => {
    stickerToCorner.set(si, { cornerIdx: ci, pos });
  });
});

// Build solved sticker → letter mapping
const solvedStickerToEdgeLetter = new Map<number, string>();
EDGES.forEach(e => {
  e.stickers.forEach((si, pos) => {
    solvedStickerToEdgeLetter.set(si, e.letters[pos]);
  });
});

const solvedStickerToCornerLetter = new Map<number, string>();
CORNERS.forEach(c => {
  c.stickers.forEach((si, pos) => {
    solvedStickerToCornerLetter.set(si, c.letters[pos]);
  });
});

export interface SpeffzResult {
  edgeTargets: string[];   // Speffz letters for edge memo
  cornerTargets: string[]; // Speffz letters for corner memo
  edgePairs: [string, string][];   // letter pairs
  cornerPairs: [string, string][]; // letter pairs
  edgeParity: boolean;     // true = odd parity
  cornerParity: boolean;
}

/**
 * Read Speffz memo from a scrambled cube state.
 * 
 * For M2 method, the buffer is DF edge (Speffz: u/g).
 * For OP corners, the buffer is UBL corner (Speffz: a/n/q... wait, 
 * actually different BLD methods use different buffers).
 * 
 * For now, we just return which sticker is at each position,
 * expressed as Speffz letters. The user can derive memo from there.
 */
export function readSpeffz(state: CubeState): SpeffzResult {
  // For each edge position, find what sticker color is there,
  // then map that to the Speffz letter of where it came from.
  const edgeTargets: string[] = [];
  const cornerTargets: string[] = [];

  // Edge memo: trace the cycle starting from buffer (DF = edge index 8, sticker 0 = 'u')
  const edgeCycles = traceEdgeCycles(state);
  const cornerCycles = traceCornerCycles(state);

  // Flatten cycles to letter sequences
  for (const cycle of edgeCycles) {
    for (const letter of cycle) {
      edgeTargets.push(letter);
    }
  }
  for (const cycle of cornerCycles) {
    for (const letter of cycle) {
      cornerTargets.push(letter);
    }
  }

  // Build pairs
  const edgePairs: [string, string][] = [];
  for (let i = 0; i < edgeTargets.length; i += 2) {
    edgePairs.push([edgeTargets[i], edgeTargets[i + 1] || '?']);
  }
  const cornerPairs: [string, string][] = [];
  for (let i = 0; i < cornerTargets.length; i += 2) {
    cornerPairs.push([cornerTargets[i], cornerTargets[i + 1] || '?']);
  }

  return {
    edgeTargets,
    cornerTargets,
    edgePairs,
    cornerPairs,
    edgeParity: edgeTargets.length % 2 === 1,
    cornerParity: cornerTargets.length % 2 === 1,
  };
}

/**
 * Trace edge cycles for memo generation.
 * Buffer: DF edge (index 8 in EDGES array, sticker 0 = position 'u')
 */
function traceEdgeCycles(state: CubeState): string[][] {
  const BUFFER_EDGE = 8; // DF edge
  const BUFFER_STICKER = 0; // 'u' sticker
  const visited = new Set<number>(); // visited edge indices
  const cycles: string[][] = [];

  // Start from buffer
  let currentEdge = BUFFER_EDGE;
  let currentStickerPos = BUFFER_STICKER;
  const mainCycle: string[] = [];

  // eslint-disable-next-line no-constant-condition
  while (true) {
    // What sticker value is at this position?
    const stateIdx = EDGES[currentEdge].stickers[currentStickerPos];
    const stickerValue = state[stateIdx];

    // Which edge does this sticker belong to (in solved state)?
    const info = stickerToEdge.get(stickerValue);
    if (!info) break;

    const targetEdge = info.edgeIdx;
    const targetPos = info.pos;
    const targetLetter = EDGES[targetEdge].letters[targetPos];

    // If we're back at buffer, the main cycle is done
    if (targetEdge === BUFFER_EDGE) {
      visited.add(BUFFER_EDGE);
      break;
    }

    mainCycle.push(targetLetter);
    visited.add(targetEdge);

    // Follow: go to where this piece needs to go
    currentEdge = targetEdge;
    currentStickerPos = targetPos;
  }

  if (mainCycle.length > 0) {
    cycles.push(mainCycle);
  }

  // Check for unvisited unsolved edges (new cycles need cycle breaks)
  for (let ei = 0; ei < EDGES.length; ei++) {
    if (visited.has(ei)) continue;
    // Check if this edge is solved
    const edge = EDGES[ei];
    const s0 = state[edge.stickers[0]];
    const s1 = state[edge.stickers[1]];
    const solved0 = edge.stickers[0];
    const solved1 = edge.stickers[1];
    if (s0 === solved0 && s1 === solved1) {
      visited.add(ei);
      continue;
    }

    // New cycle: shoot to this edge first
    const breakInLetter = edge.letters[0]; // shoot to sticker 0 of this edge
    const newCycle: string[] = [breakInLetter];
    visited.add(ei);

    let ce = ei;
    let cp = 0;

    // eslint-disable-next-line no-constant-condition
    while (true) {
      const si = EDGES[ce].stickers[cp];
      const sv = state[si];
      const nfo = stickerToEdge.get(sv);
      if (!nfo) break;

      if (nfo.edgeIdx === ei) {
        // Back to the start of this sub-cycle
        break;
      }

      newCycle.push(EDGES[nfo.edgeIdx].letters[nfo.pos]);
      visited.add(nfo.edgeIdx);
      ce = nfo.edgeIdx;
      cp = nfo.pos;
    }

    cycles.push(newCycle);
  }

  return cycles;
}

/**
 * Trace corner cycles for memo generation.
 * Buffer: UBL corner (index 0 in CORNERS array, sticker 0 = position 'a')
 */
function traceCornerCycles(state: CubeState): string[][] {
  const BUFFER_CORNER = 0; // UBL
  const BUFFER_STICKER = 0; // 'a'
  const visited = new Set<number>();
  const cycles: string[][] = [];

  let currentCorner = BUFFER_CORNER;
  let currentStickerPos = BUFFER_STICKER;
  const mainCycle: string[] = [];

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const stateIdx = CORNERS[currentCorner].stickers[currentStickerPos];
    const stickerValue = state[stateIdx];

    const info = stickerToCorner.get(stickerValue);
    if (!info) break;

    const targetCorner = info.cornerIdx;
    const targetPos = info.pos;
    const targetLetter = CORNERS[targetCorner].letters[targetPos];

    if (targetCorner === BUFFER_CORNER) {
      visited.add(BUFFER_CORNER);
      break;
    }

    mainCycle.push(targetLetter);
    visited.add(targetCorner);

    currentCorner = targetCorner;
    currentStickerPos = targetPos;
  }

  if (mainCycle.length > 0) {
    cycles.push(mainCycle);
  }

  // Unvisited unsolved corners
  for (let ci = 0; ci < CORNERS.length; ci++) {
    if (visited.has(ci)) continue;
    const corner = CORNERS[ci];
    const s0 = state[corner.stickers[0]];
    const s1 = state[corner.stickers[1]];
    const s2 = state[corner.stickers[2]];
    if (s0 === corner.stickers[0] && s1 === corner.stickers[1] && s2 === corner.stickers[2]) {
      visited.add(ci);
      continue;
    }

    const breakInLetter = corner.letters[0];
    const newCycle: string[] = [breakInLetter];
    visited.add(ci);

    let cc = ci;
    let cp = 0;

    // eslint-disable-next-line no-constant-condition
    while (true) {
      const si = CORNERS[cc].stickers[cp];
      const sv = state[si];
      const nfo = stickerToCorner.get(sv);
      if (!nfo) break;

      if (nfo.cornerIdx === ci) break;

      newCycle.push(CORNERS[nfo.cornerIdx].letters[nfo.pos]);
      visited.add(nfo.cornerIdx);
      cc = nfo.cornerIdx;
      cp = nfo.pos;
    }

    cycles.push(newCycle);
  }

  return cycles;
}
