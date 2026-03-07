// SRS (Spaced Repetition System) — Simplified SM-2 Algorithm
// For BLD trainer: tracks per-letter (a-x) flashcard performance

export type TrainingMode = 'pos2letter' | 'letter2pos';

export interface CardState {
  letter: string;           // a-x
  interval: number;         // days until next review
  easiness: number;         // easiness factor (default 2.5)
  repetitions: number;      // consecutive correct answers
  nextReview: string;       // ISO date string (YYYY-MM-DD)
  totalReviews: number;     // all-time review count
  correctReviews: number;   // all-time correct count
  lastRating: number | null; // last rating (0=miss, 1=fuzzy, 2=correct)
}

export type Rating = 0 | 1 | 2; // 0=不记得, 1=模糊, 2=记得

const LETTERS = 'abcdefghijklmnopqrstuvwx'.split('');
const STORAGE_KEY = 'bld_srs_state';
const MIN_EF = 1.3;

function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + Math.round(days));
  return d.toISOString().split('T')[0];
}

export function initCard(letter: string): CardState {
  return {
    letter,
    interval: 0,
    easiness: 2.5,
    repetitions: 0,
    nextReview: todayStr(),
    totalReviews: 0,
    correctReviews: 0,
    lastRating: null,
  };
}

export function loadSrsState(): Record<string, CardState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function saveSrsState(state: Record<string, CardState>): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getAllCards(): Record<string, CardState> {
  const saved = loadSrsState();
  const cards: Record<string, CardState> = {};
  for (const letter of LETTERS) {
    cards[letter] = saved[letter] ?? initCard(letter);
  }
  return cards;
}

/**
 * Apply SM-2 update after rating a card.
 * Rating: 0=不记得, 1=模糊, 2=记得
 */
export function applyRating(card: CardState, rating: Rating): CardState {
  const updated = { ...card };
  updated.totalReviews += 1;
  updated.lastRating = rating;

  if (rating === 2) {
    // Correct
    updated.correctReviews += 1;
    if (updated.repetitions === 0) {
      updated.interval = 1;
    } else if (updated.repetitions === 1) {
      updated.interval = 6;
    } else {
      updated.interval = Math.round(updated.interval * updated.easiness);
    }
    updated.repetitions += 1;
    // EF stays the same for "correct"
  } else if (rating === 1) {
    // Fuzzy — counted as correct but interval doesn't grow as fast
    updated.correctReviews += 1;
    updated.interval = Math.max(1, Math.round(updated.interval * 0.5));
    updated.easiness = Math.max(MIN_EF, updated.easiness - 0.15);
    // Don't reset repetitions, but don't increment either
  } else {
    // Incorrect (rating 0)
    updated.interval = 1;
    updated.repetitions = 0;
    updated.easiness = Math.max(MIN_EF, updated.easiness - 0.2);
  }

  updated.nextReview = addDays(updated.interval);
  return updated;
}

/**
 * Get the queue of cards due for review today.
 * Due cards first (sorted by nextReview asc), then new cards.
 */
export function getDueQueue(cards: Record<string, CardState>): CardState[] {
  const today = todayStr();
  const due: CardState[] = [];
  const newCards: CardState[] = [];

  for (const letter of LETTERS) {
    const card = cards[letter];
    if (card.totalReviews === 0) {
      newCards.push(card);
    } else if (card.nextReview <= today) {
      due.push(card);
    }
  }

  // Sort due by nextReview ascending (most overdue first)
  due.sort((a, b) => a.nextReview.localeCompare(b.nextReview));

  return [...due, ...newCards];
}

/**
 * Mastery level for a card (0-100%)
 */
export function getMastery(card: CardState): number {
  if (card.totalReviews === 0) return 0;
  return Math.round((card.correctReviews / card.totalReviews) * 100);
}

/**
 * Mastery tier: 'low' | 'mid' | 'high' | 'new'
 */
export function getMasteryTier(card: CardState): 'new' | 'low' | 'mid' | 'high' {
  if (card.totalReviews === 0) return 'new';
  const m = getMastery(card);
  if (m < 60) return 'low';
  if (m < 80) return 'mid';
  return 'high';
}

/**
 * Aggregate stats
 */
export interface SrsStats {
  totalReviews: number;
  totalCorrect: number;
  accuracyRate: number;
  dueToday: number;
  masteredCount: number; // mastery >= 80%
}

export function getStats(cards: Record<string, CardState>): SrsStats {
  const today = todayStr();
  let totalReviews = 0;
  let totalCorrect = 0;
  let dueToday = 0;
  let masteredCount = 0;

  for (const card of Object.values(cards)) {
    totalReviews += card.totalReviews;
    totalCorrect += card.correctReviews;
    if (card.totalReviews === 0 || card.nextReview <= today) dueToday++;
    if (getMastery(card) >= 80 && card.totalReviews > 0) masteredCount++;
  }

  return {
    totalReviews,
    totalCorrect,
    accuracyRate: totalReviews > 0 ? Math.round((totalCorrect / totalReviews) * 100) : 0,
    dueToday,
    masteredCount,
  };
}

export { LETTERS, todayStr };
