"use client";

import { useState, useEffect, useCallback } from "react";
import { Rating } from "@/lib/srs";

interface FlashcardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  onRate: (rating: Rating) => void;
  cardKey: string; // used to reset flip state when card changes
}

export function Flashcard({ front, back, onRate, cardKey }: FlashcardProps) {
  const [flipped, setFlipped] = useState(false);

  // Reset flip when card changes
  useEffect(() => {
    setFlipped(false);
  }, [cardKey]);

  const handleFlip = useCallback(() => {
    if (!flipped) setFlipped(true);
  }, [flipped]);

  // Spacebar to flip
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        handleFlip();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleFlip]);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-lg mx-auto">
      {/* Card */}
      <div
        className="relative w-full cursor-pointer"
        style={{ perspective: "1000px" }}
        onClick={handleFlip}
      >
        <div
          className="relative transition-transform duration-500"
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* Front */}
          <div
            className="w-full rounded-2xl border border-slate-700 bg-slate-800 flex items-center justify-center p-8 min-h-[200px]"
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="text-center">
              {front}
              <p className="text-slate-500 text-sm mt-4">点击翻转 / 按空格键</p>
            </div>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 w-full rounded-2xl border border-indigo-700 bg-slate-800 flex items-center justify-center p-8 min-h-[200px]"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="text-center">
              {back}
            </div>
          </div>
        </div>
      </div>

      {/* Rating buttons — only show after flip */}
      <div
        className={`flex gap-3 w-full transition-opacity duration-300 ${
          flipped ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <button
          onClick={() => onRate(0)}
          className="flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border border-red-700 bg-red-900/30 hover:bg-red-800/50 text-red-400 hover:text-red-300 transition-colors"
        >
          <span className="text-xl">✗</span>
          <span className="text-sm font-medium">不记得</span>
        </button>
        <button
          onClick={() => onRate(1)}
          className="flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border border-yellow-700 bg-yellow-900/30 hover:bg-yellow-800/50 text-yellow-400 hover:text-yellow-300 transition-colors"
        >
          <span className="text-xl">△</span>
          <span className="text-sm font-medium">模糊</span>
        </button>
        <button
          onClick={() => onRate(2)}
          className="flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border border-green-700 bg-green-900/30 hover:bg-green-800/50 text-green-400 hover:text-green-300 transition-colors"
        >
          <span className="text-xl">✓</span>
          <span className="text-sm font-medium">记得</span>
        </button>
      </div>
    </div>
  );
}
