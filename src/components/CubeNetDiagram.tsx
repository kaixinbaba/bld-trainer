"use client";

import React, { useState } from "react";
import {
  Face,
  FACE_COLORS,
  FACE_LAYOUT,
  EDGE_STICKERS,
  CORNER_STICKERS,
  getFaceStickers,
  getEdgePartner,
  getCornerPartners,
} from "@/lib/speffz";

interface CubeNetDiagramProps {
  type: "edge" | "corner";
}

const FACES: Face[] = ["U", "F", "R", "B", "L", "D"];
const FACE_LABELS: Record<Face, string> = {
  U: "U",
  F: "F",
  R: "R",
  B: "B",
  L: "L",
  D: "D",
};

const STICKER_SIZE = 36;
const STICKER_GAP = 2;
const FACE_SIZE = STICKER_SIZE * 3 + STICKER_GAP * 2;
const FACE_GAP = 4;

export default function CubeNetDiagram({ type }: CubeNetDiagramProps) {
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  // Get all highlighted letters when a letter is selected
  const highlightedLetters = React.useMemo(() => {
    if (!selectedLetter) return new Set<string>();
    const set = new Set<string>([selectedLetter]);
    if (type === "edge") {
      getEdgePartner(selectedLetter).forEach((l) => set.add(l));
    } else {
      getCornerPartners(selectedLetter).forEach((l) => set.add(l));
    }
    return set;
  }, [selectedLetter, type]);

  const handleLetterClick = (letter: string) => {
    setSelectedLetter((prev) => (prev === letter ? null : letter));
  };

  const netWidth = (FACE_SIZE + FACE_GAP) * 4 - FACE_GAP;
  const netHeight = (FACE_SIZE + FACE_GAP) * 3 - FACE_GAP;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Cube Net SVG */}
      <div className="overflow-x-auto w-full flex justify-center">
        <svg
          width={netWidth}
          height={netHeight}
          viewBox={`0 0 ${netWidth} ${netHeight}`}
          className="flex-shrink-0"
        >
          {FACES.map((face) => {
            const layout = FACE_LAYOUT.find((l) => l.face === face)!;
            const stickers = getFaceStickers(face, type);
            const faceX = layout.col * (FACE_SIZE + FACE_GAP);
            const faceY = layout.row * (FACE_SIZE + FACE_GAP);
            const faceColor = FACE_COLORS[face];

            return (
              <g key={face} transform={`translate(${faceX}, ${faceY})`}>
                {/* Face background */}
                <rect
                  x={0}
                  y={0}
                  width={FACE_SIZE}
                  height={FACE_SIZE}
                  fill="#1e293b"
                  rx={3}
                />
                {/* Face label */}
                <text
                  x={-8}
                  y={FACE_SIZE / 2}
                  dominantBaseline="middle"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize={10}
                  fontWeight="bold"
                >
                  {FACE_LABELS[face]}
                </text>
                {/* 9 stickers */}
                {Array.from({ length: 9 }).map((_, idx) => {
                  const row = Math.floor(idx / 3);
                  const col = idx % 3;
                  const x = col * (STICKER_SIZE + STICKER_GAP);
                  const y = row * (STICKER_SIZE + STICKER_GAP);
                  const isCenter = idx === 4;
                  const letter = isCenter ? null : stickers[idx];
                  const isHighlighted =
                    letter !== null && highlightedLetters.has(letter);
                  const isSelected = letter !== null && letter === selectedLetter;

                  let stickerFill = faceColor;
                  let opacity = 1;

                  if (selectedLetter !== null) {
                    if (isCenter) {
                      opacity = 0.4;
                    } else if (isHighlighted) {
                      opacity = 1;
                    } else {
                      opacity = 0.25;
                    }
                  }

                  return (
                    <g key={idx}>
                      <rect
                        x={x}
                        y={y}
                        width={STICKER_SIZE}
                        height={STICKER_SIZE}
                        fill={stickerFill}
                        opacity={opacity}
                        rx={3}
                        stroke={isSelected ? "#facc15" : isHighlighted && !isSelected ? "#f97316" : "transparent"}
                        strokeWidth={isSelected || isHighlighted ? 2 : 0}
                        style={{
                          cursor: letter ? "pointer" : "default",
                          transition: "opacity 0.15s",
                        }}
                        onClick={() => letter && handleLetterClick(letter)}
                      />
                      {letter && (
                        <text
                          x={x + STICKER_SIZE / 2}
                          y={y + STICKER_SIZE / 2}
                          dominantBaseline="middle"
                          textAnchor="middle"
                          fill={
                            isHighlighted
                              ? "#1a1a1a"
                              : "rgba(0,0,0,0.7)"
                          }
                          fontSize={13}
                          fontWeight="bold"
                          style={{ cursor: "pointer", userSelect: "none" }}
                          onClick={() => handleLetterClick(letter)}
                        >
                          {letter}
                        </text>
                      )}
                      {isCenter && (
                        <text
                          x={x + STICKER_SIZE / 2}
                          y={y + STICKER_SIZE / 2}
                          dominantBaseline="middle"
                          textAnchor="middle"
                          fill="rgba(0,0,0,0.5)"
                          fontSize={11}
                          fontWeight="bold"
                        >
                          {face}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selection info */}
      {selectedLetter && (
        <div className="text-sm text-amber-400 bg-amber-950/30 border border-amber-800/50 rounded-lg px-4 py-2">
          {type === "edge" ? (
            <>
              已选: <strong>{selectedLetter}</strong> — 高亮同一棱块的两个贴纸 (点击取消)
            </>
          ) : (
            <>
              已选: <strong>{selectedLetter}</strong> — 高亮同一角块的三个贴纸 (点击取消)
            </>
          )}
        </div>
      )}
    </div>
  );
}

// Reference table component for displaying letter → position mappings
interface SpeffzTableProps {
  type: "edge" | "corner";
  highlightedLetters?: Set<string>;
  onLetterClick?: (letter: string) => void;
  selectedLetter?: string | null;
}

export function SpeffzTable({
  type,
}: SpeffzTableProps) {
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  const stickers = type === "edge" ? EDGE_STICKERS : CORNER_STICKERS;
  type StickerItem = typeof stickers[number];
  const groupedByFace: Record<Face, StickerItem[]> = {
    U: [], F: [], R: [], B: [], L: [], D: [],
  };

  for (const s of stickers) {
    (groupedByFace[s.face] as StickerItem[]).push(s);
  }

  const handleClick = (letter: string) => {
    setSelectedLetter((prev) => (prev === letter ? null : letter));
  };

  const getHighlighted = (letter: string) => {
    if (!selectedLetter) return false;
    if (letter === selectedLetter) return true;
    if (type === "edge") return getEdgePartner(selectedLetter).includes(letter);
    return getCornerPartners(selectedLetter).includes(letter);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-slate-800">
            <th className="text-left px-3 py-2 text-slate-300 font-semibold border border-slate-700">
              字母
            </th>
            <th className="text-left px-3 py-2 text-slate-300 font-semibold border border-slate-700">
              位置
            </th>
            <th className="text-left px-3 py-2 text-slate-300 font-semibold border border-slate-700">
              说明
            </th>
            <th className="text-left px-3 py-2 text-slate-300 font-semibold border border-slate-700">
              {type === "edge" ? "所在棱" : "所在角"}
            </th>
          </tr>
        </thead>
        <tbody>
          {FACES.map((face) => {
            const faceStickers = groupedByFace[face];
            return faceStickers.map((s, i) => {
              const isHL = getHighlighted(s.letter);
              const isSelected = s.letter === selectedLetter;
              const partnerId = type === "edge"
                ? ('edgeId' in s ? s.edgeId : '')
                : ('cornerId' in s ? s.cornerId : '');

              return (
                <tr
                  key={s.letter}
                  className={`border border-slate-700 cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-amber-900/40"
                      : isHL
                      ? "bg-orange-900/30"
                      : i % 2 === 0
                      ? "bg-slate-900/30"
                      : "bg-slate-800/30"
                  }`}
                  onClick={() => handleClick(s.letter)}
                >
                  <td className="px-3 py-2 border border-slate-700">
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded font-bold text-sm ${
                        isSelected
                          ? "bg-amber-500 text-black"
                          : isHL
                          ? "bg-orange-500 text-black"
                          : "text-slate-200"
                      }`}
                      style={{
                        backgroundColor: !isSelected && !isHL
                          ? FACE_COLORS[s.face]
                          : undefined,
                        color: !isSelected && !isHL ? "rgba(0,0,0,0.75)" : undefined,
                      }}
                    >
                      {s.letter}
                    </span>
                  </td>
                  <td className="px-3 py-2 border border-slate-700 text-slate-300 font-mono">
                    {s.position}
                  </td>
                  <td className="px-3 py-2 border border-slate-700 text-slate-400">
                    {s.description}
                  </td>
                  <td className="px-3 py-2 border border-slate-700 text-slate-500 font-mono text-xs">
                    {partnerId}
                  </td>
                </tr>
              );
            });
          })}
        </tbody>
      </table>
    </div>
  );
}
