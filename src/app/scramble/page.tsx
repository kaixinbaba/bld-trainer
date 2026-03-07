'use client';

import { useState, useCallback, useEffect } from 'react';
import { generateScramble } from '@/lib/scramble';
import { applyScramble, computeSpeffz } from '@/lib/cube';
import {
  loadScrambleHistory,
  saveScrambleRecord,
  clearScrambleHistory,
  setCurrentScramble,
  ScrambleRecord,
} from '@/lib/scramble-history';

type Length = 15 | 20 | 25;

function formatDate(ts: number): string {
  return new Date(ts).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ScramblePage() {
  const [length, setLength] = useState<Length>(20);
  const [scramble, setScramble] = useState<string>('');
  const [result, setResult] = useState<ReturnType<typeof computeSpeffz> | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<ScrambleRecord[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [recorded, setRecorded] = useState(false);

  useEffect(() => {
    setHistory(loadScrambleHistory());
  }, []);

  const generate = useCallback(() => {
    const s = generateScramble(length);
    setScramble(s);
    const state = applyScramble(s);
    const r = computeSpeffz(state);
    setResult(r);
    setCopied(false);
    setRecorded(false);
    setCurrentScramble(s);
  }, [length]);

  const copyScramble = () => {
    if (!scramble) return;
    navigator.clipboard.writeText(scramble).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const recordScramble = useCallback(() => {
    if (!scramble || !result || recorded) return;
    const record = saveScrambleRecord({
      scramble,
      edges: result.edgePairs,
      corners: result.cornerPairs,
      edgeParity: result.edgeParity,
      cornerParity: result.cornerParity,
    });
    setHistory((prev) => [record, ...prev].slice(0, 50));
    setRecorded(true);
  }, [scramble, result, recorded]);

  const handleClearHistory = () => {
    clearScrambleHistory();
    setHistory([]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">打乱生成器</h1>
        <p className="text-slate-400">
          生成随机 WCA 标准打乱，自动计算 Speffz 编码字母对和奇偶性。
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Length picker */}
        <div className="flex gap-1 bg-slate-800 p-1 rounded-lg">
          {([15, 20, 25] as Length[]).map((l) => (
            <button
              key={l}
              onClick={() => setLength(l)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                length === l
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {l} 步
            </button>
          ))}
        </div>

        {/* Generate button */}
        <button
          onClick={generate}
          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors"
        >
          生成打乱
        </button>
      </div>

      {/* Scramble display */}
      {scramble && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">打乱公式</span>
            <div className="flex gap-2">
              <button
                onClick={copyScramble}
                className="text-xs px-3 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
              >
                {copied ? '✓ 已复制' : '复制'}
              </button>
              <button
                onClick={recordScramble}
                disabled={recorded}
                className={`text-xs px-3 py-1 rounded transition-colors ${
                  recorded
                    ? 'bg-green-900/40 text-green-400 cursor-default'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                }`}
              >
                {recorded ? '✓ 已记录' : '📝 记录'}
              </button>
            </div>
          </div>
          <p className="font-mono text-xl text-slate-100 leading-relaxed tracking-wide">
            {scramble}
          </p>
        </div>
      )}

      {/* Encoding result */}
      {result && (
        <div className="space-y-6">
          {/* Parity badge */}
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400">奇偶性：</span>
            {result.edgeParity || result.cornerParity ? (
              <span className="px-3 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full text-sm font-medium">
                ⚠️ 奇置换（需处理奇偶）
              </span>
            ) : (
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-sm font-medium">
                ✓ 偶置换
              </span>
            )}
          </div>

          {/* Two columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Edges */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-200">棱块 (M2)</h3>
                {result.edgeParity && (
                  <span className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                    奇
                  </span>
                )}
              </div>
              {result.edgePairs.length === 0 ? (
                <p className="text-slate-500 text-sm">棱块已复原 ✓</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {result.edgePairs.map((pair, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-indigo-600/20 border border-indigo-500/30 rounded-lg font-mono text-indigo-300 text-sm font-semibold tracking-wider uppercase"
                    >
                      {pair}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Corners */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-200">角块 (OP)</h3>
                {result.cornerParity && (
                  <span className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                    奇
                  </span>
                )}
              </div>
              {result.cornerPairs.length === 0 ? (
                <p className="text-slate-500 text-sm">角块已复原 ✓</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {result.cornerPairs.map((pair, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-purple-600/20 border border-purple-500/30 rounded-lg font-mono text-purple-300 text-sm font-semibold tracking-wider uppercase"
                    >
                      {pair}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Memo string */}
          {(result.edgePairs.length > 0 || result.cornerPairs.length > 0) && (
            <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-5">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">记忆串</p>
              <p className="font-mono text-lg text-slate-100 tracking-widest">
                <span className="text-indigo-300">{result.edgePairs.join(' ')}</span>
                {result.edgePairs.length > 0 && result.cornerPairs.length > 0 && (
                  <span className="text-slate-600 mx-2">|</span>
                )}
                <span className="text-purple-300">{result.cornerPairs.join(' ')}</span>
              </p>
            </div>
          )}
        </div>
      )}

      {!scramble && (
        <div className="text-center py-16 text-slate-600">
          <p className="text-4xl mb-4">🎲</p>
          <p>点击「生成打乱」开始</p>
        </div>
      )}

      {/* History */}
      <div className="border border-slate-700 rounded-xl overflow-hidden">
        <button
          onClick={() => setShowHistory((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-4 bg-slate-800/60 hover:bg-slate-800 transition-colors text-sm font-medium text-slate-300"
        >
          <span>📊 练习历史 {history.length > 0 && `(${history.length})`}</span>
          <span className="text-slate-500">{showHistory ? '▲' : '▼'}</span>
        </button>

        {showHistory && (
          <div className="bg-slate-900/50">
            {history.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">暂无记录，点击「📝 记录」保存打乱</p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-500 text-xs uppercase tracking-wider">
                        <th className="text-left px-4 py-3">时间</th>
                        <th className="text-left px-4 py-3">打乱</th>
                        <th className="text-left px-4 py-3">棱块</th>
                        <th className="text-left px-4 py-3">角块</th>
                        <th className="text-left px-4 py-3">奇偶</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((rec) => (
                        <tr key={rec.id} className="border-b border-slate-800 hover:bg-slate-800/30">
                          <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{formatDate(rec.ts)}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-300 max-w-[200px] truncate" title={rec.scramble}>
                            {rec.scramble}
                          </td>
                          <td className="px-4 py-3 font-mono text-indigo-300 text-xs">{rec.edges.join(' ') || '—'}</td>
                          <td className="px-4 py-3 font-mono text-purple-300 text-xs">{rec.corners.join(' ') || '—'}</td>
                          <td className="px-4 py-3">
                            {rec.edgeParity || rec.cornerParity
                              ? <span className="text-amber-400 text-xs">奇</span>
                              : <span className="text-emerald-400 text-xs">偶</span>
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-3 border-t border-slate-700">
                  <button
                    onClick={handleClearHistory}
                    className="text-xs text-slate-500 hover:text-red-400 transition-colors"
                  >
                    🗑️ 清除历史
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
