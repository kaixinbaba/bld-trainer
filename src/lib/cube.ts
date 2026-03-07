// 3x3 Cube simulation for BLD scramble generation and Speffz encoding
// Edge sticker indices: 0-23 (UF=0,1 | UR=2,3 | UB=4,5 | UL=6,7 | FR=8,9 | FL=10,11 | BL=12,13 | BR=14,15 | DF=16,17 | DR=18,19 | DB=20,21 | DL=22,23)
// Corner sticker indices: 0-23 (UFR=0,1,2 | UBR=3,4,5 | UBL=6,7,8 | UFL=9,10,11 | DFR=12,13,14 | DBR=15,16,17 | DBL=18,19,20 | DFL=21,22,23)

// Speffz edge letters: a-x for sticker positions
// Order: UF(a,b) UR(c,d) UB(e,f) UL(g,h) FR(i,j) FL(k,l) BL(m,n) BR(o,p) DF(q,r) DR(s,t) DB(u,v) DL(w,x)
export const EDGE_SPEFFZ = 'abcdefghijklmnopqrstuvwx'.split('');

// Speffz corner letters: a-x for sticker positions
// Order: UFR(a,b,c) UBR(d,e,f) UBL(g,h,i) UFL(j,k,l) DFR(m,n,o) DBR(p,q,r) DBL(s,t,u) DFL(v,w,x)
export const CORNER_SPEFFZ = 'abcdefghijklmnopqrstuvwx'.split('');

export type CubeState = {
  edges: number[];    // 24 stickers
  corners: number[];  // 24 stickers
};

export function solvedCube(): CubeState {
  return {
    edges: Array.from({ length: 24 }, (_, i) => i),
    corners: Array.from({ length: 24 }, (_, i) => i),
  };
}

// Edge move definitions: array of 4-cycles [a,b,c,d] means a→b→c→d→a
const EDGE_MOVES: Record<string, number[][]> = {
  U: [[0,2,4,6],[1,3,5,7]],
  D: [[16,22,20,18],[17,23,21,19]],
  F: [[1,8,16,11],[0,9,17,10]],  // UF2→FR0→DF0→FL1
  B: [[5,12,21,15],[4,13,20,14]], // UB2→BL0→DB1→BR1
  R: [[3,14,19,8],[2,15,18,9]],   // UR2→BR0→DR0→FR1
  L: [[7,10,23,13],[6,11,22,12]], // UL2→FL0→DL0→BL1
};

// Corner move definitions: 4-cycles
const CORNER_MOVES: Record<string, number[][]> = {
  U: [[0,3,6,9],[1,4,7,10],[2,5,8,11]],
  D: [[12,21,18,15],[13,22,19,16],[14,23,20,17]],
  F: [[2,12,23,9],[0,13,21,11],[1,14,22,10]],   // UFR→DFR→DFL→UFL
  B: [[5,6,18,17],[3,8,20,15],[4,7,19,16]],      // UBR→UBL→DBL→DBR
  R: [[1,4,16,13],[2,5,17,14],[0,3,15,12]],      // UFR→UBR→DBR→DFR (U sticker)
  L: [[10,7,19,22],[11,8,20,23],[9,6,18,21]],    // UFL→UBL→DBL→DFL
};

function applyCycle(arr: number[], cycle: number[]): number[] {
  const result = [...arr];
  const last = arr[cycle[cycle.length - 1]];
  for (let i = cycle.length - 1; i > 0; i--) {
    result[cycle[i]] = arr[cycle[i - 1]];
  }
  result[cycle[0]] = last;
  return result;
}

function applyMove(state: CubeState, face: string, count: number): CubeState {
  let edges = [...state.edges];
  let corners = [...state.corners];
  for (let i = 0; i < count; i++) {
    for (const cycle of (EDGE_MOVES[face] ?? [])) {
      edges = applyCycle(edges, cycle);
    }
    for (const cycle of (CORNER_MOVES[face] ?? [])) {
      corners = applyCycle(corners, cycle);
    }
  }
  return { edges, corners };
}

export function applyScramble(scramble: string): CubeState {
  let state = solvedCube();
  const moves = scramble.trim().split(/\s+/).filter(Boolean);
  for (const move of moves) {
    const face = move[0];
    const mod = move.slice(1);
    const count = mod === "'" ? 3 : mod === '2' ? 2 : 1;
    if (EDGE_MOVES[face]) {
      state = applyMove(state, face, count);
    }
  }
  return state;
}

export type SpeffzResult = {
  edgePairs: string[];   // e.g. ["ab", "cd"]
  cornerPairs: string[]; // e.g. ["ef", "gh"]
  edgeParity: boolean;   // true = odd parity
  cornerParity: boolean;
};

// M2 buffer: UF = sticker indices 0 (U side) and 1 (F side). Buffer letter = 'a' (index 0)
const EDGE_BUFFER = 0;
// OP buffer: UFR = sticker indices 0,1,2. Buffer letter = 'a' (index 0)
const CORNER_BUFFER = 0;

export function computeSpeffz(state: CubeState): SpeffzResult {
  const edgePairs: string[] = [];
  const cornerPairs: string[] = [];

  // Edge BLD solve simulation (M2-style)
  const edgeSolved = new Array(24).fill(false);
  let edgeCycles = 0;

  // Mark buffer piece's positions as "in buffer"
  // We trace cycles from unsolved positions
  const edges = state.edges;

  // Find all edge cycles
  const edgeVisited = new Array(24).fill(false);
  // Mark buffer stickers
  edgeVisited[EDGE_BUFFER] = true;
  edgeVisited[edges.indexOf(EDGE_BUFFER)] = true; // partner sticker of buffer piece

  // Simple approach: collect letter pairs for memo
  // For each unsolved sticker not in buffer, trace where it needs to go
  const edgeMemo: string[] = [];
  const edgeDone = new Array(24).fill(false);
  // Mark pairs: sticker i and its partner (i^1 for edges)
  for (let i = 0; i < 24; i++) {
    if (edges[i] === i) edgeDone[i] = true;
  }

  // BLD memo: from buffer, follow the chain
  let pos = EDGE_BUFFER;
  const bufferPiece = Math.floor(EDGE_BUFFER / 2); // piece index 0
  let shootCount = 0;

  // Collect unsolved pieces (not buffer)
  const getEdgePiece = (stickerIdx: number) => Math.floor(stickerIdx / 2);
  const edgePieceSolved = new Array(12).fill(false);
  for (let p = 0; p < 12; p++) {
    edgePieceSolved[p] = (edges[p * 2] === p * 2 && edges[p * 2 + 1] === p * 2 + 1);
  }

  // Simplified memo extraction: pair each unsolved target sticker
  const edgeTargets: number[] = [];
  const edgePieceUsed = new Array(12).fill(false);
  edgePieceUsed[bufferPiece] = true;

  // Follow cycle from buffer
  let cur = edges[EDGE_BUFFER]; // where does buffer's U sticker come from?
  while (cur !== EDGE_BUFFER && shootCount < 24) {
    const piece = getEdgePiece(cur);
    if (piece === bufferPiece) break;
    edgeTargets.push(cur);
    const partnerCur = cur ^ 1;
    edgeTargets.push(edges[partnerCur]);
    edgePieceUsed[piece] = true;
    cur = edges[cur ^ 1]; // follow partner
    if (cur === EDGE_BUFFER) break;
    shootCount++;
  }

  // Find remaining unsolved pieces and add as new cycles
  for (let p = 0; p < 12; p++) {
    if (!edgePieceUsed[p] && !edgePieceSolved[p]) {
      const s0 = p * 2;
      edgeTargets.push(s0);
      edgePieceUsed[p] = true;
      let c = edges[s0 ^ 1];
      while (getEdgePiece(c) !== p && edgeTargets.length < 48) {
        const cp = getEdgePiece(c);
        if (!edgePieceUsed[cp]) {
          edgeTargets.push(c);
          edgePieceUsed[cp] = true;
        }
        c = edges[c ^ 1];
      }
    }
  }

  // Build pairs from targets
  for (let i = 0; i < edgeTargets.length; i += 2) {
    if (i + 1 < edgeTargets.length) {
      edgePairs.push(EDGE_SPEFFZ[edgeTargets[i]] + EDGE_SPEFFZ[edgeTargets[i + 1]]);
    } else {
      edgePairs.push(EDGE_SPEFFZ[edgeTargets[i]]);
    }
  }

  const edgeParity = edgeTargets.length % 2 === 1;

  // Corner memo (simplified)
  const corners = state.corners;
  const getCornerPiece = (s: number) => Math.floor(s / 3);
  const cornerPieceUsed = new Array(8).fill(false);
  const cornerPieceSolved = new Array(8).fill(false);
  const cornerBufPiece = Math.floor(CORNER_BUFFER / 3);

  for (let p = 0; p < 8; p++) {
    cornerPieceSolved[p] = (corners[p * 3] === p * 3 && corners[p * 3 + 1] === p * 3 + 1 && corners[p * 3 + 2] === p * 3 + 2);
  }
  cornerPieceUsed[cornerBufPiece] = true;

  const cornerTargets: number[] = [];
  let ccur = corners[CORNER_BUFFER];
  let cShoot = 0;
  while (ccur !== CORNER_BUFFER && cShoot < 24) {
    const cp = getCornerPiece(ccur);
    if (cp === cornerBufPiece) break;
    cornerTargets.push(ccur);
    cornerPieceUsed[cp] = true;
    // follow to next: find where this piece's primary sticker goes
    const offset = ccur % 3;
    const nextS = corners[cp * 3 + ((offset + 1) % 3)];
    ccur = nextS;
    if (ccur === CORNER_BUFFER) break;
    // find corner target for next cycle step
    if (!cornerPieceUsed[getCornerPiece(ccur)]) {
      cornerTargets.push(ccur);
      cornerPieceUsed[getCornerPiece(ccur)] = true;
    }
    ccur = corners[(ccur - (ccur % 3)) + ((ccur % 3 + 2) % 3)];
    cShoot++;
  }

  for (let p = 0; p < 8; p++) {
    if (!cornerPieceUsed[p] && !cornerPieceSolved[p]) {
      cornerTargets.push(p * 3);
      cornerPieceUsed[p] = true;
    }
  }

  for (let i = 0; i < cornerTargets.length; i += 2) {
    if (i + 1 < cornerTargets.length) {
      cornerPairs.push(CORNER_SPEFFZ[cornerTargets[i]] + CORNER_SPEFFZ[cornerTargets[i + 1]]);
    } else {
      cornerPairs.push(CORNER_SPEFFZ[cornerTargets[i]]);
    }
  }

  const cornerParity = cornerTargets.length % 2 === 1;

  return { edgePairs, cornerPairs, edgeParity, cornerParity };
}
