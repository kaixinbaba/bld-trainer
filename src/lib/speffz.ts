// Speffz encoding scheme data
// Each face uses standard cube colors:
// U=white, F=green, R=red, B=blue, L=orange, D=yellow

export type Face = 'U' | 'F' | 'R' | 'B' | 'L' | 'D';

export const FACE_COLORS: Record<Face, string> = {
  U: '#FFFFFF', // white
  F: '#009B48', // green
  R: '#B90000', // red
  B: '#0045AD', // blue
  L: '#FF5900', // orange
  D: '#FFD500', // yellow
};

export const FACE_NAMES: Record<Face, string> = {
  U: '顶面',
  F: '前面',
  R: '右面',
  B: '后面',
  L: '左面',
  D: '底面',
};

// Edge sticker positions: letter → [face, position description]
// 12 edges × 2 stickers = 24 positions (a-x)
export interface EdgeSticker {
  letter: string;
  face: Face;
  position: string; // e.g. "UB" = U face, back edge
  description: string; // human readable
  edgeId: string; // which edge this belongs to (e.g. "UB")
  stickerIndex: number; // 0 or 1 within the edge
}

export const EDGE_STICKERS: EdgeSticker[] = [
  // U face edges (a-d)
  { letter: 'a', face: 'U', position: 'UB', description: 'U面-后棱 (UB)', edgeId: 'UB', stickerIndex: 0 },
  { letter: 'b', face: 'U', position: 'UR', description: 'U面-右棱 (UR)', edgeId: 'UR', stickerIndex: 0 },
  { letter: 'c', face: 'U', position: 'UF', description: 'U面-前棱 (UF)', edgeId: 'UF', stickerIndex: 0 },
  { letter: 'd', face: 'U', position: 'UL', description: 'U面-左棱 (UL)', edgeId: 'UL', stickerIndex: 0 },
  // F face edges (e-h)
  { letter: 'e', face: 'F', position: 'FU', description: 'F面-上棱 (FU)', edgeId: 'UF', stickerIndex: 1 },
  { letter: 'f', face: 'F', position: 'FR', description: 'F面-右棱 (FR)', edgeId: 'FR', stickerIndex: 0 },
  { letter: 'g', face: 'F', position: 'FD', description: 'F面-下棱 (FD)', edgeId: 'DF', stickerIndex: 1 },
  { letter: 'h', face: 'F', position: 'FL', description: 'F面-左棱 (FL)', edgeId: 'FL', stickerIndex: 0 },
  // R face edges (i-l)
  { letter: 'i', face: 'R', position: 'RU', description: 'R面-上棱 (RU)', edgeId: 'UR', stickerIndex: 1 },
  { letter: 'j', face: 'R', position: 'RB', description: 'R面-后棱 (RB)', edgeId: 'BR', stickerIndex: 1 },
  { letter: 'k', face: 'R', position: 'RD', description: 'R面-下棱 (RD)', edgeId: 'DR', stickerIndex: 1 },
  { letter: 'l', face: 'R', position: 'RF', description: 'R面-前棱 (RF)', edgeId: 'FR', stickerIndex: 1 },
  // B face edges (m-p)
  { letter: 'm', face: 'B', position: 'BU', description: 'B面-上棱 (BU)', edgeId: 'UB', stickerIndex: 1 },
  { letter: 'n', face: 'B', position: 'BL', description: 'B面-左棱 (BL)', edgeId: 'BL', stickerIndex: 0 },
  { letter: 'o', face: 'B', position: 'BD', description: 'B面-下棱 (BD)', edgeId: 'DB', stickerIndex: 1 },
  { letter: 'p', face: 'B', position: 'BR', description: 'B面-右棱 (BR)', edgeId: 'BR', stickerIndex: 0 },
  // L face edges (q-t)
  { letter: 'q', face: 'L', position: 'LU', description: 'L面-上棱 (LU)', edgeId: 'UL', stickerIndex: 1 },
  { letter: 'r', face: 'L', position: 'LF', description: 'L面-前棱 (LF)', edgeId: 'FL', stickerIndex: 1 },
  { letter: 's', face: 'L', position: 'LD', description: 'L面-下棱 (LD)', edgeId: 'DL', stickerIndex: 1 },
  { letter: 't', face: 'L', position: 'LB', description: 'L面-后棱 (LB)', edgeId: 'BL', stickerIndex: 1 },
  // D face edges (u-x)
  { letter: 'u', face: 'D', position: 'DF', description: 'D面-前棱 (DF)', edgeId: 'DF', stickerIndex: 0 },
  { letter: 'v', face: 'D', position: 'DR', description: 'D面-右棱 (DR)', edgeId: 'DR', stickerIndex: 0 },
  { letter: 'w', face: 'D', position: 'DB', description: 'D面-后棱 (DB)', edgeId: 'DB', stickerIndex: 0 },
  { letter: 'x', face: 'D', position: 'DL', description: 'D面-左棱 (DL)', edgeId: 'DL', stickerIndex: 0 },
];

// Corner sticker positions: letter → [face, position description]
// 8 corners × 3 stickers = 24 positions (a-x)
export interface CornerSticker {
  letter: string;
  face: Face;
  position: string; // e.g. "UBL"
  description: string;
  cornerId: string; // which corner (e.g. "UBL")
  stickerIndex: number; // 0, 1, or 2 within the corner
}

export const CORNER_STICKERS: CornerSticker[] = [
  // U face corners (a-d)
  { letter: 'a', face: 'U', position: 'UBL', description: 'U面-后左角 (UBL)', cornerId: 'UBL', stickerIndex: 0 },
  { letter: 'b', face: 'U', position: 'UBR', description: 'U面-后右角 (UBR)', cornerId: 'UBR', stickerIndex: 0 },
  { letter: 'c', face: 'U', position: 'UFR', description: 'U面-前右角 (UFR)', cornerId: 'UFR', stickerIndex: 0 },
  { letter: 'd', face: 'U', position: 'UFL', description: 'U面-前左角 (UFL)', cornerId: 'UFL', stickerIndex: 0 },
  // F face corners (e-h)
  { letter: 'e', face: 'F', position: 'FUL', description: 'F面-上左角 (FUL)', cornerId: 'UFL', stickerIndex: 1 },
  { letter: 'f', face: 'F', position: 'FUR', description: 'F面-上右角 (FUR)', cornerId: 'UFR', stickerIndex: 1 },
  { letter: 'g', face: 'F', position: 'FDR', description: 'F面-下右角 (FDR)', cornerId: 'DFR', stickerIndex: 1 },
  { letter: 'h', face: 'F', position: 'FDL', description: 'F面-下左角 (FDL)', cornerId: 'DFL', stickerIndex: 1 },
  // R face corners (i-l)
  { letter: 'i', face: 'R', position: 'RUF', description: 'R面-上前角 (RUF)', cornerId: 'UFR', stickerIndex: 2 },
  { letter: 'j', face: 'R', position: 'RUB', description: 'R面-上后角 (RUB)', cornerId: 'UBR', stickerIndex: 2 },
  { letter: 'k', face: 'R', position: 'RDB', description: 'R面-下后角 (RDB)', cornerId: 'DBR', stickerIndex: 2 },
  { letter: 'l', face: 'R', position: 'RDF', description: 'R面-下前角 (RDF)', cornerId: 'DFR', stickerIndex: 2 },
  // B face corners (m-p)
  { letter: 'm', face: 'B', position: 'BUR', description: 'B面-上右角 (BUR)', cornerId: 'UBR', stickerIndex: 1 },
  { letter: 'n', face: 'B', position: 'BUL', description: 'B面-上左角 (BUL)', cornerId: 'UBL', stickerIndex: 1 },
  { letter: 'o', face: 'B', position: 'BDL', description: 'B面-下左角 (BDL)', cornerId: 'DBL', stickerIndex: 1 },
  { letter: 'p', face: 'B', position: 'BDR', description: 'B面-下右角 (BDR)', cornerId: 'DBR', stickerIndex: 1 },
  // L face corners (q-t)
  { letter: 'q', face: 'L', position: 'LUB', description: 'L面-上后角 (LUB)', cornerId: 'UBL', stickerIndex: 2 },
  { letter: 'r', face: 'L', position: 'LUF', description: 'L面-上前角 (LUF)', cornerId: 'UFL', stickerIndex: 2 },
  { letter: 's', face: 'L', position: 'LDF', description: 'L面-下前角 (LDF)', cornerId: 'DFL', stickerIndex: 2 },
  { letter: 't', face: 'L', position: 'LDB', description: 'L面-下后角 (LDB)', cornerId: 'DBL', stickerIndex: 2 },
  // D face corners (u-x)
  { letter: 'u', face: 'D', position: 'DFL', description: 'D面-前左角 (DFL)', cornerId: 'DFL', stickerIndex: 0 },
  { letter: 'v', face: 'D', position: 'DFR', description: 'D面-前右角 (DFR)', cornerId: 'DFR', stickerIndex: 0 },
  { letter: 'w', face: 'D', position: 'DBR', description: 'D面-后右角 (DBR)', cornerId: 'DBR', stickerIndex: 0 },
  { letter: 'x', face: 'D', position: 'DBL', description: 'D面-后左角 (DBL)', cornerId: 'DBL', stickerIndex: 0 },
];

// Get all letters in an edge (both stickers)
export function getEdgeLetters(edgeId: string): string[] {
  return EDGE_STICKERS
    .filter(s => s.edgeId === edgeId)
    .sort((a, b) => a.stickerIndex - b.stickerIndex)
    .map(s => s.letter);
}

// Get all letters in a corner (all 3 stickers)
export function getCornerLetters(cornerId: string): string[] {
  return CORNER_STICKERS
    .filter(s => s.cornerId === cornerId)
    .sort((a, b) => a.stickerIndex - b.stickerIndex)
    .map(s => s.letter);
}

// Given an edge letter, get the other letter on the same edge
export function getEdgePartner(letter: string): string[] {
  const sticker = EDGE_STICKERS.find(s => s.letter === letter);
  if (!sticker) return [];
  return EDGE_STICKERS.filter(s => s.edgeId === sticker.edgeId && s.letter !== letter).map(s => s.letter);
}

// Given a corner letter, get the other letters on the same corner
export function getCornerPartners(letter: string): string[] {
  const sticker = CORNER_STICKERS.find(s => s.letter === letter);
  if (!sticker) return [];
  return CORNER_STICKERS.filter(s => s.cornerId === sticker.cornerId && s.letter !== letter).map(s => s.letter);
}

// Cube net layout:
// The standard cube net layout positions each face at (col, row) in a grid.
// Layout:
//       [U]
//  [L] [F] [R] [B]
//       [D]
// Each face is a 3x3 grid of stickers

export interface FaceLayout {
  face: Face;
  col: number; // 0-indexed column in the net grid
  row: number; // 0-indexed row in the net grid
}

export const FACE_LAYOUT: FaceLayout[] = [
  { face: 'U', col: 1, row: 0 },
  { face: 'L', col: 0, row: 1 },
  { face: 'F', col: 1, row: 1 },
  { face: 'R', col: 2, row: 1 },
  { face: 'B', col: 3, row: 1 },
  { face: 'D', col: 1, row: 2 },
];

// For each face, the 9 sticker positions in reading order (row by row, left to right)
// Position indices: 0=TL, 1=TM, 2=TR, 3=ML, 4=MM(center), 5=MR, 6=BL, 7=BM, 8=BR
// Edge sticker positions on each face (center is always face color, no letter):
// U face: 1=a(UB), 5=b(UR), 7=c(UF), 3=d(UL)    wait... let me re-check orientation
// 
// Standard cube net orientation (looking at F face):
// U face viewed from above: top=B, right=R, bottom=F, left=L
//   So UB sticker is at top of U face (index 1), UR at right (index 5), UF at bottom (index 7), UL at left (index 3)
//
// F face: top=U, right=R, bottom=D, left=L
//   FU at top(1), FR at right(5), FD at bottom(7), FL at left(3)
//
// etc.

export type StickerType = 'edge' | 'corner' | 'center' | 'none';

export interface StickerInfo {
  letter?: string;
  type: StickerType;
  face: Face;
}

// Returns the 9 stickers for each face in reading order [0..8]
// Index: 0=TL, 1=TM, 2=TR, 3=ML, 4=center, 5=MR, 6=BL, 7=BM, 8=BR
// For edges, only positions 1,3,5,7 have letters (the 4 edge stickers)
// For corners, positions 0,2,6,8 have letters
// Position 4 is always center

export function getFaceStickers(face: Face, type: 'edge' | 'corner'): (string | null)[] {
  // Returns array of 9: letter or null for each sticker position
  const result: (string | null)[] = Array(9).fill(null);
  
  if (type === 'edge') {
    const faceStickers = EDGE_STICKERS.filter(s => s.face === face);
    for (const s of faceStickers) {
      // Map position to index
      const pos = s.position; // e.g. "UB", "UR", "UF", "UL"
      // For each face, determine which edge sticker goes where
      const idx = getEdgeStickerIndex(face, pos);
      if (idx !== -1) result[idx] = s.letter;
    }
  } else {
    const faceStickers = CORNER_STICKERS.filter(s => s.face === face);
    for (const s of faceStickers) {
      const idx = getCornerStickerIndex(face, s.position);
      if (idx !== -1) result[idx] = s.letter;
    }
  }
  
  return result;
}

function getEdgeStickerIndex(face: Face, position: string): number {
  // position is like "UB" meaning U-face, B-side edge
  // Returns: 1=top, 3=left, 5=right, 7=bottom in reading order
  const edgeMap: Record<string, Record<string, number>> = {
    U: { UB: 1, UR: 5, UF: 7, UL: 3 },
    F: { FU: 1, FR: 5, FD: 7, FL: 3 },
    R: { RU: 1, RB: 5, RD: 7, RF: 3 },
    B: { BU: 1, BL: 5, BD: 7, BR: 3 }, // B face: viewed from back, left/right are swapped
    L: { LU: 1, LF: 5, LD: 7, LB: 3 },
    D: { DF: 1, DR: 5, DB: 7, DL: 3 },
  };
  return edgeMap[face]?.[position] ?? -1;
}

function getCornerStickerIndex(face: Face, position: string): number {
  // Returns: 0=TL, 2=TR, 6=BL, 8=BR
  const cornerMap: Record<string, Record<string, number>> = {
    U: { UBL: 0, UBR: 2, UFR: 8, UFL: 6 },
    F: { FUL: 0, FUR: 2, FDR: 8, FDL: 6 },
    R: { RUF: 0, RUB: 2, RDB: 8, RDF: 6 },
    B: { BUR: 0, BUL: 2, BDL: 8, BDR: 6 }, // B face mirrored
    L: { LUB: 0, LUF: 2, LDF: 8, LDB: 6 },
    D: { DFL: 0, DFR: 2, DBR: 8, DBL: 6 },
  };
  return cornerMap[face]?.[position] ?? -1;
}
