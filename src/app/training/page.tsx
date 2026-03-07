"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getAllCards,
  saveSrsState,
  getDueQueue,
  applyRating,
  getMastery,
  getMasteryTier,
  getStats,
  CardState,
  Rating,
  TrainingMode,
  LETTERS,
} from "@/lib/srs";
import { EDGE_STICKERS } from "@/lib/speffz";
import { Flashcard } from "@/components/Flashcard";
import { speak, isSpeechAvailable, stopSpeech } from "@/lib/speech";

// Build a quick lookup: letter → EdgeSticker
const letterMap = Object.fromEntries(
  EDGE_STICKERS.map((s) => [s.letter, s])
);

// ─── Mastery Grid ────────────────────────────────────────────────────────────

function MasteryGrid({ cards }: { cards: Record<string, CardState> }) {
  const tierColors = {
    new: "bg-slate-700 text-slate-400 border-slate-600",
    low: "bg-red-900/60 text-red-300 border-red-700",
    mid: "bg-yellow-900/60 text-yellow-300 border-yellow-700",
    high: "bg-green-900/60 text-green-300 border-green-700",
  };

  return (
    <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
        掌握度总览
      </h3>
      <div className="grid grid-cols-6 gap-2">
        {LETTERS.map((letter) => {
          const card = cards[letter];
          const tier = getMasteryTier(card);
          const mastery = getMastery(card);
          const sticker = letterMap[letter];
          return (
            <div
              key={letter}
              title={`${letter.toUpperCase()} — ${sticker?.description ?? letter} — ${mastery}%`}
              className={`flex flex-col items-center rounded-lg border p-2 text-center ${tierColors[tier]}`}
            >
              <span className="text-lg font-bold leading-none">{letter}</span>
              <span className="text-xs mt-0.5 opacity-75">
                {card.totalReviews === 0 ? "新" : `${mastery}%`}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex gap-4 mt-3 text-xs text-slate-500">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-600 inline-block" /> 未学</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-700 inline-block" /> &lt;60%</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-700 inline-block" /> 60-80%</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-700 inline-block" /> ≥80%</span>
      </div>
    </div>
  );
}

// ─── Stats Bar ────────────────────────────────────────────────────────────────

function StatsBar({
  reviewed,
  total,
  stats,
}: {
  reviewed: number;
  total: number;
  stats: ReturnType<typeof getStats>;
}) {
  const pct = total > 0 ? Math.round((reviewed / total) * 100) : 0;
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-slate-400">
        <span>今日进度: {reviewed} / {total}</span>
        <span>{pct}%</span>
      </div>
      <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex gap-4 text-xs text-slate-500 pt-1">
        <span>总复习: {stats.totalReviews}</span>
        <span>准确率: {stats.accuracyRate}%</span>
        <span>已掌握: {stats.masteredCount}/24</span>
      </div>
    </div>
  );
}

// ─── Completion Screen ────────────────────────────────────────────────────────

function CompletionScreen({
  stats,
  onReset,
}: {
  stats: ReturnType<typeof getStats>;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] gap-6 text-center">
      <div className="text-5xl">🎉</div>
      <div>
        <h2 className="text-2xl font-bold text-slate-100 mb-1">今日完成！</h2>
        <p className="text-slate-400">没有更多需要复习的卡片了</p>
      </div>
      <div className="flex gap-6 text-sm">
        <div className="text-center">
          <div className="text-2xl font-bold text-indigo-400">{stats.totalReviews}</div>
          <div className="text-slate-500">总复习次数</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-400">{stats.accuracyRate}%</div>
          <div className="text-slate-500">准确率</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-400">{stats.masteredCount}/24</div>
          <div className="text-slate-500">已掌握</div>
        </div>
      </div>
      <button
        onClick={onReset}
        className="px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
      >
        再复习一轮
      </button>
    </div>
  );
}

// ─── Voice Toggle Button ──────────────────────────────────────────────────────

function VoiceToggle({
  enabled,
  available,
  onToggle,
}: {
  enabled: boolean;
  available: boolean;
  onToggle: () => void;
}) {
  if (!available) {
    return (
      <button
        disabled
        title="您的浏览器不支持语音合成"
        className="p-2 rounded-lg border border-slate-700 text-slate-600 cursor-not-allowed"
      >
        🔇
      </button>
    );
  }

  return (
    <button
      onClick={onToggle}
      title={enabled ? "关闭语音模式" : "开启语音模式（自动朗读字母）"}
      className={`p-2 rounded-lg border text-sm font-medium transition-colors flex items-center gap-1.5 ${
        enabled
          ? "bg-indigo-600 border-indigo-500 text-white"
          : "border-slate-600 text-slate-400 hover:text-slate-200 hover:border-slate-500"
      }`}
    >
      <span>{enabled ? "🔊" : "🔈"}</span>
      <span className="hidden sm:inline">{enabled ? "语音开" : "语音"}</span>
    </button>
  );
}

// ─── Main Training Page ───────────────────────────────────────────────────────

export default function TrainingPage() {
  const [cards, setCards] = useState<Record<string, CardState>>({});
  const [mode, setMode] = useState<TrainingMode>("pos2letter");
  const [queue, setQueue] = useState<CardState[]>([]);
  const [reviewed, setReviewed] = useState(0);
  const [totalDue, setTotalDue] = useState(0);
  const [showStats, setShowStats] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speechAvailable, setSpeechAvailable] = useState(false);

  // Load on mount
  useEffect(() => {
    const loaded = getAllCards();
    setCards(loaded);
    const due = getDueQueue(loaded);
    setQueue(due);
    setTotalDue(due.length);
    setMounted(true);
    setSpeechAvailable(isSpeechAvailable());
  }, []);

  // Stop speech when component unmounts or voice is disabled
  useEffect(() => {
    if (!voiceEnabled) {
      stopSpeech();
    }
  }, [voiceEnabled]);

  const currentCard = queue[0] ?? null;

  const handleReveal = useCallback(() => {
    if (voiceEnabled && currentCard) {
      // Small delay to let the card animation start before speaking
      setTimeout(() => {
        speak(currentCard.letter);
      }, 150);
    }
  }, [voiceEnabled, currentCard]);

  const handleRate = useCallback(
    (rating: Rating) => {
      if (!currentCard) return;
      const updated = applyRating(currentCard, rating);
      const newCards = { ...cards, [updated.letter]: updated };
      setCards(newCards);
      saveSrsState(newCards);
      setQueue((q) => q.slice(1));
      setReviewed((r) => r + 1);
    },
    [currentCard, cards]
  );

  const handleReset = useCallback(() => {
    const due = getDueQueue(cards);
    setQueue(due);
    setTotalDue(due.length);
    setReviewed(0);
  }, [cards]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-slate-400">加载中...</div>
      </div>
    );
  }

  const stats = getStats(cards);
  const sticker = currentCard ? letterMap[currentCard.letter] : null;
  const isDone = queue.length === 0;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">记忆训练</h1>
          <p className="text-slate-400 text-sm mt-1">SRS 间隔重复 — Speffz 字母练习</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Voice Toggle */}
          <VoiceToggle
            enabled={voiceEnabled}
            available={speechAvailable}
            onToggle={() => setVoiceEnabled((v) => !v)}
          />
          {/* Stats Toggle */}
          <button
            onClick={() => setShowStats((v) => !v)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
              showStats
                ? "bg-indigo-600 border-indigo-500 text-white"
                : "border-slate-600 text-slate-400 hover:text-slate-200 hover:border-slate-500"
            }`}
          >
            {showStats ? "隐藏统计" : "查看统计"}
          </button>
        </div>
      </div>

      {/* Voice mode hint */}
      {voiceEnabled && (
        <div className="flex items-center gap-2 text-xs text-indigo-300 bg-indigo-900/30 border border-indigo-800 rounded-lg px-3 py-2">
          <span>🔊</span>
          <span>语音模式已开启 — 每张卡片出现时会自动朗读字母</span>
        </div>
      )}

      {/* Mode Toggle */}
      <div className="flex gap-1 bg-slate-800 p-1 rounded-lg w-fit">
        <button
          onClick={() => setMode("pos2letter")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            mode === "pos2letter"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          位置 → 字母
        </button>
        <button
          onClick={() => setMode("letter2pos")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            mode === "letter2pos"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          字母 → 位置
        </button>
      </div>

      {/* Progress */}
      {totalDue > 0 && (
        <StatsBar reviewed={reviewed} total={totalDue} stats={stats} />
      )}

      {/* Stats Grid */}
      {showStats && <MasteryGrid cards={cards} />}

      {/* Flashcard or Completion */}
      {isDone ? (
        <CompletionScreen stats={stats} onReset={handleReset} />
      ) : currentCard && sticker ? (
        <Flashcard
          cardKey={currentCard.letter + mode}
          voiceActive={voiceEnabled}
          onReveal={handleReveal}
          front={
            mode === "pos2letter" ? (
              <div>
                <div className="text-4xl font-bold text-slate-100 mb-2">
                  {sticker.position}
                </div>
                <div className="text-slate-400 text-base">{sticker.description}</div>
                <div className="mt-3 text-xs text-slate-600 uppercase tracking-wider">
                  这个位置的 Speffz 字母是？
                </div>
              </div>
            ) : (
              <div>
                <div className="text-6xl font-bold text-indigo-400 mb-2">
                  {currentCard.letter}
                </div>
                <div className="mt-3 text-xs text-slate-600 uppercase tracking-wider">
                  这个字母对应哪个位置？
                </div>
              </div>
            )
          }
          back={
            mode === "pos2letter" ? (
              <div>
                <div className="text-6xl font-bold text-indigo-400 mb-2">
                  {currentCard.letter}
                </div>
                <div className="text-slate-400 text-sm">{sticker.description}</div>
              </div>
            ) : (
              <div>
                <div className="text-4xl font-bold text-slate-100 mb-2">
                  {sticker.position}
                </div>
                <div className="text-slate-400 text-base">{sticker.description}</div>
                <div className="text-2xl font-bold text-indigo-400 mt-2">
                  = {currentCard.letter}
                </div>
              </div>
            )
          }
          onRate={handleRate}
        />
      ) : null}

      {/* Card info */}
      {currentCard && !isDone && (
        <div className="text-center text-xs text-slate-600">
          剩余 {queue.length} 张 ·{" "}
          {currentCard.totalReviews === 0
            ? "新卡片"
            : `上次: ${currentCard.nextReview} · 复习 ${currentCard.totalReviews} 次`}
        </div>
      )}
    </div>
  );
}
