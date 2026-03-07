// Algorithm library for BLD solving
// M2 method for edges, Old Pochmann (OP) for corners

export interface Algorithm {
  id: string;
  type: 'M2' | 'OP' | 'Parity';
  letterPair: string; // e.g. "AC" (buffer→target in Speffz)
  bufferLetter: string; // Speffz letter for buffer
  targetLetter: string; // Speffz letter for target
  position: string; // e.g. "UF→UB"
  setup?: string; // setup moves (for OP)
  alg: string; // main algorithm moves
  teardown?: string; // inverse setup moves (for OP)
  fullAlg: string; // complete algorithm including setup/teardown
  description?: string;
}

// -------------------------------------------------------
// M2 EDGE ALGORITHMS
// Buffer: UF (Speffz: B)
// All 22 non-buffer positions (Speffz A,C-X excluding B)
// -------------------------------------------------------
// Speffz sticker order for edges:
// A=UB, B=UF(buffer), C=UR, D=UL
// E=LU, F=LF, G=LD, H=LB
// I=FU, J=FR, K=FD, L=FL
// M=RU, N=RB, O=RD, P=RF
// Q=BU, R=BR, S=BD, T=BL
// U=DF, V=DR, W=DB, X=DL

export const m2Algorithms: Algorithm[] = [
  {
    id: 'm2-a',
    type: 'M2',
    letterPair: 'BA',
    bufferLetter: 'B',
    targetLetter: 'A',
    position: 'UF→UB',
    alg: "M2",
    fullAlg: "M2",
    description: "UB position"
  },
  {
    id: 'm2-c',
    type: 'M2',
    letterPair: 'BC',
    bufferLetter: 'B',
    targetLetter: 'C',
    position: 'UF→UR',
    alg: "U R U' M2 U R' U'",
    fullAlg: "U R U' M2 U R' U'",
    description: "UR position"
  },
  {
    id: 'm2-d',
    type: 'M2',
    letterPair: 'BD',
    bufferLetter: 'B',
    targetLetter: 'D',
    position: 'UF→UL',
    alg: "U' L' U M2 U' L U",
    fullAlg: "U' L' U M2 U' L U",
    description: "UL position"
  },
  {
    id: 'm2-e',
    type: 'M2',
    letterPair: 'BE',
    bufferLetter: 'B',
    targetLetter: 'E',
    position: 'UF→LU',
    alg: "L' U' L U M2 U' L' U L",
    fullAlg: "L' U' L U M2 U' L' U L",
    description: "LU position (flip of UL)"
  },
  {
    id: 'm2-f',
    type: 'M2',
    letterPair: 'BF',
    bufferLetter: 'B',
    targetLetter: 'F',
    position: 'UF→LF',
    alg: "L' U' L U M2 U' L' U L B' L' B",
    fullAlg: "L' U' L U M2 U' L' U L B' L' B",
    description: "LF position"
  },
  {
    id: 'm2-g',
    type: 'M2',
    letterPair: 'BG',
    bufferLetter: 'B',
    targetLetter: 'G',
    position: 'UF→LD',
    alg: "L U L' M2 L U' L'",
    fullAlg: "L U L' M2 L U' L'",
    description: "LD position"
  },
  {
    id: 'm2-h',
    type: 'M2',
    letterPair: 'BH',
    bufferLetter: 'B',
    targetLetter: 'H',
    position: 'UF→LB',
    alg: "L' U L U' M2 U L' U' L",
    fullAlg: "L' U L U' M2 U L' U' L",
    description: "LB position"
  },
  {
    id: 'm2-i',
    type: 'M2',
    letterPair: 'BI',
    bufferLetter: 'B',
    targetLetter: 'I',
    position: 'UF→FU',
    alg: "U M2 U'",
    fullAlg: "U M2 U'",
    description: "FU position (flip of UF buffer - treated specially)"
  },
  {
    id: 'm2-j',
    type: 'M2',
    letterPair: 'BJ',
    bufferLetter: 'B',
    targetLetter: 'J',
    position: 'UF→FR',
    alg: "R U R' U' M2 U R U' R'",
    fullAlg: "R U R' U' M2 U R U' R'",
    description: "FR position"
  },
  {
    id: 'm2-k',
    type: 'M2',
    letterPair: 'BK',
    bufferLetter: 'B',
    targetLetter: 'K',
    position: 'UF→FD',
    alg: "D R2 M2 R2 D'",
    fullAlg: "D R2 M2 R2 D'",
    description: "FD position"
  },
  {
    id: 'm2-l',
    type: 'M2',
    letterPair: 'BL',
    bufferLetter: 'B',
    targetLetter: 'L',
    position: 'UF→FL',
    alg: "L' U L U' M2 U L' U' L",
    fullAlg: "L' U L U' M2 U L' U' L",
    description: "FL position"
  },
  {
    id: 'm2-m',
    type: 'M2',
    letterPair: 'BM',
    bufferLetter: 'B',
    targetLetter: 'M',
    position: 'UF→RU',
    alg: "R U' R' U M2 U' R U R'",
    fullAlg: "R U' R' U M2 U' R U R'",
    description: "RU position (flip of UR)"
  },
  {
    id: 'm2-n',
    type: 'M2',
    letterPair: 'BN',
    bufferLetter: 'B',
    targetLetter: 'N',
    position: 'UF→RB',
    alg: "R' U R U' M2 U R' U' R",
    fullAlg: "R' U R U' M2 U R' U' R",
    description: "RB position"
  },
  {
    id: 'm2-o',
    type: 'M2',
    letterPair: 'BO',
    bufferLetter: 'B',
    targetLetter: 'O',
    position: 'UF→RD',
    alg: "R' U' R M2 R' U R",
    fullAlg: "R' U' R M2 R' U R",
    description: "RD position"
  },
  {
    id: 'm2-p',
    type: 'M2',
    letterPair: 'BP',
    bufferLetter: 'B',
    targetLetter: 'P',
    position: 'UF→RF',
    alg: "R U R' U' M2 U R U' R'",
    fullAlg: "R U R' U' M2 U R U' R'",
    description: "RF position"
  },
  {
    id: 'm2-q',
    type: 'M2',
    letterPair: 'BQ',
    bufferLetter: 'B',
    targetLetter: 'Q',
    position: 'UF→BU',
    alg: "U' M2 U",
    fullAlg: "U' M2 U",
    description: "BU position (flip of UB)"
  },
  {
    id: 'm2-r',
    type: 'M2',
    letterPair: 'BR',
    bufferLetter: 'B',
    targetLetter: 'R',
    position: 'UF→BR',
    alg: "R2 U M2 U' R2",
    fullAlg: "R2 U M2 U' R2",
    description: "BR position"
  },
  {
    id: 'm2-s',
    type: 'M2',
    letterPair: 'BS',
    bufferLetter: 'B',
    targetLetter: 'S',
    position: 'UF→BD',
    alg: "M2",
    fullAlg: "M2",
    description: "BD position (opposite to UF buffer)"
  },
  {
    id: 'm2-t',
    type: 'M2',
    letterPair: 'BT',
    bufferLetter: 'B',
    targetLetter: 'T',
    position: 'UF→BL',
    alg: "L2 U' M2 U L2",
    fullAlg: "L2 U' M2 U L2",
    description: "BL position"
  },
  {
    id: 'm2-u',
    type: 'M2',
    letterPair: 'BU',
    bufferLetter: 'B',
    targetLetter: 'U',
    position: 'UF→DF',
    alg: "D' L2 M2 L2 D",
    fullAlg: "D' L2 M2 L2 D",
    description: "DF position"
  },
  {
    id: 'm2-v',
    type: 'M2',
    letterPair: 'BV',
    bufferLetter: 'B',
    targetLetter: 'V',
    position: 'UF→DR',
    alg: "D R2 M2 R2 D'",
    fullAlg: "D R2 M2 R2 D'",
    description: "DR position"
  },
  {
    id: 'm2-w',
    type: 'M2',
    letterPair: 'BW',
    bufferLetter: 'B',
    targetLetter: 'W',
    position: 'UF→DB',
    alg: "D2 M2 D2",
    fullAlg: "D2 M2 D2",
    description: "DB position"
  },
  {
    id: 'm2-x',
    type: 'M2',
    letterPair: 'BX',
    bufferLetter: 'B',
    targetLetter: 'X',
    position: 'UF→DL',
    alg: "D' L2 M2 L2 D",
    fullAlg: "D' L2 M2 L2 D",
    description: "DL position"
  },
];

// -------------------------------------------------------
// OLD POCHMANN (OP) CORNER ALGORITHMS
// Buffer: UFR (Speffz: A)
// Speffz sticker order for corners:
// A=UFR(buffer), B=URB, C=UBL, D=ULF
// E=LUF, F=LFD, G=LDB, H=LBU
// I=FUL, J=FRU, K=FDR, L=FLD  (Note: I=FUL fixes orientation)
// M=RUB, N=RBD, O=RDF, P=RFU
// Q=BUR, R=BRD, S=BDL, T=BLU
// U=DFR, V=DRB, W=DBL, X=DLF
// -------------------------------------------------------
// OP method uses Y-Perm: F R U' R' U' R U R' F' R U R' U' R' F R F'
// and T-Perm: R U R' U' R' F R2 U' R' U' R U R' F'
// Base comm: [setup, Y-perm or T-perm, setup']
// -------------------------------------------------------

const Y_PERM = "F R U' R' U' R U R' F' R U R' U' R' F R F'";
const T_PERM = "R U R' U' R' F R2 U' R' U' R U R' F'";

export const opAlgorithms: Algorithm[] = [
  // B = URB (U sticker)
  {
    id: 'op-b',
    type: 'OP',
    letterPair: 'AB',
    bufferLetter: 'A',
    targetLetter: 'B',
    position: 'UFR→URB',
    setup: "R'",
    alg: Y_PERM,
    teardown: "R",
    fullAlg: "R' " + Y_PERM + " R",
    description: "URB position"
  },
  // C = UBL (U sticker)
  {
    id: 'op-c',
    type: 'OP',
    letterPair: 'AC',
    bufferLetter: 'A',
    targetLetter: 'C',
    position: 'UFR→UBL',
    setup: "L",
    alg: Y_PERM,
    teardown: "L'",
    fullAlg: "L " + Y_PERM + " L'",
    description: "UBL position"
  },
  // D = ULF (U sticker)
  {
    id: 'op-d',
    type: 'OP',
    letterPair: 'AD',
    bufferLetter: 'A',
    targetLetter: 'D',
    position: 'UFR→ULF',
    setup: "",
    alg: Y_PERM,
    teardown: "",
    fullAlg: Y_PERM,
    description: "ULF position"
  },
  // E = LUF (L sticker)
  {
    id: 'op-e',
    type: 'OP',
    letterPair: 'AE',
    bufferLetter: 'A',
    targetLetter: 'E',
    position: 'UFR→LUF',
    setup: "F",
    alg: Y_PERM,
    teardown: "F'",
    fullAlg: "F " + Y_PERM + " F'",
    description: "LUF position (ULF twist)"
  },
  // F = LFD (L sticker)
  {
    id: 'op-f',
    type: 'OP',
    letterPair: 'AF',
    bufferLetter: 'A',
    targetLetter: 'F',
    position: 'UFR→LFD',
    setup: "F' L'",
    alg: Y_PERM,
    teardown: "L F",
    fullAlg: "F' L' " + Y_PERM + " L F",
    description: "LFD position"
  },
  // G = LDB (L sticker)
  {
    id: 'op-g',
    type: 'OP',
    letterPair: 'AG',
    bufferLetter: 'A',
    targetLetter: 'G',
    position: 'UFR→LDB',
    setup: "L' B'",
    alg: Y_PERM,
    teardown: "B L",
    fullAlg: "L' B' " + Y_PERM + " B L",
    description: "LDB position"
  },
  // H = LBU (L sticker)
  {
    id: 'op-h',
    type: 'OP',
    letterPair: 'AH',
    bufferLetter: 'A',
    targetLetter: 'H',
    position: 'UFR→LBU',
    setup: "B",
    alg: Y_PERM,
    teardown: "B'",
    fullAlg: "B " + Y_PERM + " B'",
    description: "LBU position"
  },
  // I = FUL (F sticker)
  {
    id: 'op-i',
    type: 'OP',
    letterPair: 'AI',
    bufferLetter: 'A',
    targetLetter: 'I',
    position: 'UFR→FUL',
    setup: "F'",
    alg: Y_PERM,
    teardown: "F",
    fullAlg: "F' " + Y_PERM + " F",
    description: "FUL position (ULF twist)"
  },
  // J = FRU (F sticker)
  {
    id: 'op-j',
    type: 'OP',
    letterPair: 'AJ',
    bufferLetter: 'A',
    targetLetter: 'J',
    position: 'UFR→FRU',
    setup: "F2",
    alg: Y_PERM,
    teardown: "F2",
    fullAlg: "F2 " + Y_PERM + " F2",
    description: "FRU position"
  },
  // K = FDR (F sticker)
  {
    id: 'op-k',
    type: 'OP',
    letterPair: 'AK',
    bufferLetter: 'A',
    targetLetter: 'K',
    position: 'UFR→FDR',
    setup: "R' F",
    alg: Y_PERM,
    teardown: "F' R",
    fullAlg: "R' F " + Y_PERM + " F' R",
    description: "FDR position"
  },
  // L = FLD (F sticker)
  {
    id: 'op-l',
    type: 'OP',
    letterPair: 'AL',
    bufferLetter: 'A',
    targetLetter: 'L',
    position: 'UFR→FLD',
    setup: "L F'",
    alg: Y_PERM,
    teardown: "F L'",
    fullAlg: "L F' " + Y_PERM + " F L'",
    description: "FLD position"
  },
  // M = RUB (R sticker)
  {
    id: 'op-m',
    type: 'OP',
    letterPair: 'AM',
    bufferLetter: 'A',
    targetLetter: 'M',
    position: 'UFR→RUB',
    setup: "R2",
    alg: Y_PERM,
    teardown: "R2",
    fullAlg: "R2 " + Y_PERM + " R2",
    description: "RUB position"
  },
  // N = RBD (R sticker)
  {
    id: 'op-n',
    type: 'OP',
    letterPair: 'AN',
    bufferLetter: 'A',
    targetLetter: 'N',
    position: 'UFR→RBD',
    setup: "R B",
    alg: Y_PERM,
    teardown: "B' R'",
    fullAlg: "R B " + Y_PERM + " B' R'",
    description: "RBD position"
  },
  // O = RDF (R sticker)
  {
    id: 'op-o',
    type: 'OP',
    letterPair: 'AO',
    bufferLetter: 'A',
    targetLetter: 'O',
    position: 'UFR→RDF',
    setup: "R'",
    alg: T_PERM,
    teardown: "R",
    fullAlg: "R' " + T_PERM + " R",
    description: "RDF position"
  },
  // P = RFU (R sticker)
  {
    id: 'op-p',
    type: 'OP',
    letterPair: 'AP',
    bufferLetter: 'A',
    targetLetter: 'P',
    position: 'UFR→RFU',
    setup: "R",
    alg: Y_PERM,
    teardown: "R'",
    fullAlg: "R " + Y_PERM + " R'",
    description: "RFU position"
  },
  // Q = BUR (B sticker)
  {
    id: 'op-q',
    type: 'OP',
    letterPair: 'AQ',
    bufferLetter: 'A',
    targetLetter: 'Q',
    position: 'UFR→BUR',
    setup: "R",
    alg: T_PERM,
    teardown: "R'",
    fullAlg: "R " + T_PERM + " R'",
    description: "BUR position"
  },
  // R = BRD (B sticker)
  {
    id: 'op-r',
    type: 'OP',
    letterPair: 'AR',
    bufferLetter: 'A',
    targetLetter: 'R',
    position: 'UFR→BRD',
    setup: "B2 R",
    alg: Y_PERM,
    teardown: "R' B2",
    fullAlg: "B2 R " + Y_PERM + " R' B2",
    description: "BRD position"
  },
  // S = BDL (B sticker)
  {
    id: 'op-s',
    type: 'OP',
    letterPair: 'AS',
    bufferLetter: 'A',
    targetLetter: 'S',
    position: 'UFR→BDL',
    setup: "B' L'",
    alg: Y_PERM,
    teardown: "L B",
    fullAlg: "B' L' " + Y_PERM + " L B",
    description: "BDL position"
  },
  // T = BLU (B sticker)
  {
    id: 'op-t',
    type: 'OP',
    letterPair: 'AT',
    bufferLetter: 'A',
    targetLetter: 'T',
    position: 'UFR→BLU',
    setup: "B2",
    alg: Y_PERM,
    teardown: "B2",
    fullAlg: "B2 " + Y_PERM + " B2",
    description: "BLU position"
  },
  // U = DFR (D sticker)
  {
    id: 'op-u',
    type: 'OP',
    letterPair: 'AU',
    bufferLetter: 'A',
    targetLetter: 'U',
    position: 'UFR→DFR',
    setup: "F' R",
    alg: Y_PERM,
    teardown: "R' F",
    fullAlg: "F' R " + Y_PERM + " R' F",
    description: "DFR position"
  },
  // V = DRB (D sticker)
  {
    id: 'op-v',
    type: 'OP',
    letterPair: 'AV',
    bufferLetter: 'A',
    targetLetter: 'V',
    position: 'UFR→DRB',
    setup: "R2 B",
    alg: Y_PERM,
    teardown: "B' R2",
    fullAlg: "R2 B " + Y_PERM + " B' R2",
    description: "DRB position"
  },
  // W = DBL (D sticker)
  {
    id: 'op-w',
    type: 'OP',
    letterPair: 'AW',
    bufferLetter: 'A',
    targetLetter: 'W',
    position: 'UFR→DBL',
    setup: "L' B",
    alg: Y_PERM,
    teardown: "B' L",
    fullAlg: "L' B " + Y_PERM + " B' L",
    description: "DBL position"
  },
  // X = DLF (D sticker)
  {
    id: 'op-x',
    type: 'OP',
    letterPair: 'AX',
    bufferLetter: 'A',
    targetLetter: 'X',
    position: 'UFR→DLF',
    setup: "F L'",
    alg: Y_PERM,
    teardown: "L F'",
    fullAlg: "F L' " + Y_PERM + " L F'",
    description: "DLF position"
  },
];

// -------------------------------------------------------
// PARITY ALGORITHMS
// -------------------------------------------------------

export interface ParityAlgorithm {
  id: string;
  type: 'Parity';
  name: string;
  alg: string;
  description: string;
}

export const parityAlgorithms: ParityAlgorithm[] = [
  {
    id: 'parity-standard',
    type: 'Parity',
    name: '标准奇偶校验',
    alg: "D' R2 B2 R2 D R2 U' R2 B2 R2 U",
    description: "Standard BLD parity fix (flips last edge pair)"
  },
  {
    id: 'parity-m2',
    type: 'Parity',
    name: 'M2奇偶校验',
    alg: "U2 M' U2 M' U2 M U2 M' U2 M2",
    description: "M2 method parity algorithm"
  },
  {
    id: 'parity-rf',
    type: 'Parity',
    name: 'Roux奇偶校验',
    alg: "R' U' R' U R' U R' U' R U R U R U2 R'",
    description: "Alternative parity fix for RF position"
  },
  {
    id: 'parity-op',
    type: 'Parity',
    name: 'OP奇偶校验',
    alg: "R U' R' U' R U R D R' U' R D' R' U2 R'",
    description: "Old Pochmann parity fix for corners"
  }
];

// Combined export for convenience
export const allAlgorithms: Algorithm[] = [...m2Algorithms, ...opAlgorithms];

// Helper: encode algorithm for alg.cubing.net URL
export function algToUrl(alg: string): string {
  return `https://alg.cubing.net/?alg=${encodeURIComponent(alg)}`;
}

// Helper: filter algorithms
export function filterAlgorithms(
  algorithms: Algorithm[],
  query: string
): Algorithm[] {
  if (!query) return algorithms;
  const q = query.toUpperCase();
  return algorithms.filter(
    (a) =>
      a.letterPair.toUpperCase().includes(q) ||
      a.position.toUpperCase().includes(q) ||
      a.fullAlg.toUpperCase().includes(q) ||
      (a.description?.toUpperCase().includes(q) ?? false)
  );
}
