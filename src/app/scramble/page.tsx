'use client';

import { useState, useCallback } from 'react';
import { generateScramble } from '@/lib/scramble';
import { applyScramble, readSpeffz, type SpeffzResult } from '@/lib/cube';

const LENGTHS = [15, 20, 25] as const;

export default function ScramblePage() {
  const [length, setLength] = useState<number>(20);
  const [scramble, setScramble] = useState<string>('');
  const [result, setResult] = useState<SpeffzResult | null>(null);
  const [copied, setCopied] = useState(false);

  const generate = useCallback(() => {
    const s = generateScramble(length);
    setScramble(s);
    const state = applyScramble(s);
    setResult(readSpeffz(state));
    setCopied(false);
  }, [length]);

  const copyScramble = useCallback(async () => {
    if (!scramble) return;
    try {
      await navigator.clipboard.writeText(scramble);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const ta = document.createElement('textarea');
      ta.value = scramble;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [scramble]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-400">步数:</span>
          {LENGTHS.map((l) => (
            <button
              key={l}
              onClick={() => setLength(l)}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                length === l
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
        <button
          onClick={generate}
          className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg transition-colors"
        >
          生成打乱
        </button>
      </div>

      {/* Scramble display */}
      {scramble && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xl font-mono text-slate-100 leading-relaxed tracking-wide break-all">
              {scramble}
            </p>
            <button
              onClick={copyScramble}
              className="flex-shrink-0 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm rounded transition-colors"
            >
              {copied ? '已复制 ✓' : '复制'}
            </button>
          </div>
        </div>
      )}

      {/* Encoding result */}
      {result && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Edges */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-slate-200">棱块</h3>
              <ParityBadge parity={result.edgeParity} />
            </div>
            {result.edgePairs.length === 0 ? (
              <p className="text-slate-400 text-sm">已还原</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {result.edgePairs.map(([a, b], i) => (
                  <LetterPairTile key={i} a={a} b={b} />
                ))}
              </div>
            )}
            <p className="mt-3 text-xs text-slate-500">
              共 {result.edgeTargets.length} 个目标
            </p>
          </div>

          {/* Corners */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-slate-200">角块</h3>
              <ParityBadge parity={result.cornerParity} />
            </div>
            {result.cornerPairs.length === 0 ? (
              <p className="text-slate-400 text-sm">已还原</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {result.cornerPairs.map(([a, b], i) => (
                  <LetterPairTile key={i} a={a} b={b} />
                ))}
              </div>
            )}
            <p className="mt-3 text-xs text-slate-500">
              共 {result.cornerTargets.length} 个目标
            </p>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!scramble && (
        <div className="flex items-center justify-center min-h-[30vh]">
          <p className="text-slate-500">点击「生成打乱」开始练习</p>
        </div>
      )}
    </div>
  );
}

function LetterPairTile({ a, b }: { a: string; b: string }) {
  return (
    <div className="flex items-center bg-slate-900 border border-slate-600 rounded-md overflow-hidden">
      <span className="px-2.5 py-1.5 text-lg font-mono font-bold text-amber-400">
        {a}
      </span>
      <span className="px-2.5 py-1.5 text-lg font-mono font-bold text-sky-400 border-l border-slate-600">
        {b}
      </span>
    </div>
  );
}

function ParityBadge({ parity }: { parity: boolean }) {
  return parity ? (
    <span className="px-2 py-0.5 text-xs font-medium bg-amber-900/50 text-amber-300 border border-amber-700 rounded">
      ⚠️ 奇数
    </span>
  ) : (
    <span className="px-2 py-0.5 text-xs font-medium bg-emerald-900/50 text-emerald-300 border border-emerald-700 rounded">
      ✓ 偶数
    </span>
  );
}
