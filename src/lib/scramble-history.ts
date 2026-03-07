/**
 * scramble-history.ts — localStorage persistence for scramble practice records
 */

export interface ScrambleRecord {
  id: string;
  ts: number;
  scramble: string;
  edges: string[];
  corners: string[];
  edgeParity: boolean;
  cornerParity: boolean;
}

const HISTORY_KEY = "bld_scramble_history";
const CURRENT_KEY = "bld_current_scramble";
const MAX_RECORDS = 50;

export function loadScrambleHistory(): ScrambleRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as ScrambleRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveScrambleRecord(record: Omit<ScrambleRecord, "id" | "ts">): ScrambleRecord {
  const newRecord: ScrambleRecord = {
    ...record,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ts: Date.now(),
  };
  const history = loadScrambleHistory();
  const updated = [newRecord, ...history].slice(0, MAX_RECORDS);
  if (typeof window !== "undefined") {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  }
  return newRecord;
}

export function clearScrambleHistory(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(HISTORY_KEY);
  }
}

export function setCurrentScramble(scramble: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(CURRENT_KEY, scramble);
  }
}

export function getCurrentScramble(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(CURRENT_KEY) ?? "";
}
