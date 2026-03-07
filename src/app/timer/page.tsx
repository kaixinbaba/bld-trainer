'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

type TimerState = 'IDLE' | 'MEMORIZING' | 'EXECUTING' | 'DONE';

interface TimerResult {
  id: string;
  date: string;
  memoMs: number;
  execMs: number;
  totalMs: number;
  isPB: boolean;
}

interface PBRecord {
  totalMs: number;
  memoMs: number;
}

const PB_KEY = 'bld_timer_pb';
const HISTORY_KEY = 'bld_timer_history';
const MAX_HISTORY = 20;

function formatTime(ms: number): string {
  if (ms < 0) ms = 0;
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const centiseconds = Math.floor((ms % 1000) / 10);
  if (minutes > 0) {
    return `${minutes}:${String(seconds).padStart(2, '0')}.${String(centiseconds).padStart(2, '0')}`;
  }
  return `${seconds}.${String(centiseconds).padStart(2, '0')}`;
}

function formatDate(isoStr: string): string {
  const d = new Date(isoStr);
  return d.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function loadPB(): PBRecord | null {
  try {
    const raw = localStorage.getItem(PB_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function savePB(pb: PBRecord) {
  localStorage.setItem(PB_KEY, JSON.stringify(pb));
}

function loadHistory(): TimerResult[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(history: TimerResult[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
}

export default function TimerPage() {
  const [state, setState] = useState<TimerState>('IDLE');
  const [elapsed, setElapsed] = useState(0);
  const [memoMs, setMemoMs] = useState(0);
  const [execMs, setExecMs] = useState(0);
  const [pb, setPB] = useState<PBRecord | null>(null);
  const [history, setHistory] = useState<TimerResult[]>([]);
  const [newPB, setNewPB] = useState(false);
  const [scramble, setScramble] = useState<string | null>(null);

  const startTimeRef = useRef<number>(0);
  const memoStartRef = useRef<number>(0);
  const execStartRef = useRef<number>(0);
  const rafRef = useRef<number>(0);

  // Load from localStorage on mount
  useEffect(() => {
    setPB(loadPB());
    setHistory(loadHistory());

    // Try to load scramble from localStorage (set by scramble page)
    try {
      const s = localStorage.getItem('bld_current_scramble');
      if (s) setScramble(s);
    } catch {}
  }, []);

  // RAF loop for elapsed display
  const tick = useCallback(() => {
    if (state === 'MEMORIZING') {
      setElapsed(Date.now() - memoStartRef.current);
    } else if (state === 'EXECUTING') {
      setElapsed(Date.now() - execStartRef.current);
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [state]);

  useEffect(() => {
    if (state === 'MEMORIZING' || state === 'EXECUTING') {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(rafRef.current);
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [state, tick]);

  const handleSpace = useCallback(() => {
    if (state === 'IDLE') {
      memoStartRef.current = Date.now();
      setElapsed(0);
      setMemoMs(0);
      setExecMs(0);
      setNewPB(false);
      setState('MEMORIZING');
    } else if (state === 'MEMORIZING') {
      const now = Date.now();
      const memo = now - memoStartRef.current;
      setMemoMs(memo);
      execStartRef.current = now;
      setElapsed(0);
      setState('EXECUTING');
    } else if (state === 'EXECUTING') {
      const now = Date.now();
      const exec = now - execStartRef.current;
      const memo = memoStartRef.current ? execStartRef.current - memoStartRef.current : memoMs;
      const total = memo + exec;

      setExecMs(exec);
      setElapsed(exec);

      // Check PB
      const currentPB = loadPB();
      let isNewPB = false;
      if (!currentPB || total < currentPB.totalMs) {
        const newPBRecord: PBRecord = { totalMs: total, memoMs: memo };
        savePB(newPBRecord);
        setPB(newPBRecord);
        isNewPB = true;
        setNewPB(true);
      }

      // Save to history
      const result: TimerResult = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        memoMs: memo,
        execMs: exec,
        totalMs: total,
        isPB: isNewPB,
      };
      const newHistory = [result, ...loadHistory()].slice(0, MAX_HISTORY);
      saveHistory(newHistory);
      setHistory(newHistory);

      setState('DONE');
    } else if (state === 'DONE') {
      // Space again resets
      handleReset();
    }
  }, [state, memoMs]);

  const handleReset = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    setState('IDLE');
    setElapsed(0);
    setMemoMs(0);
    setExecMs(0);
    setNewPB(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleSpace();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        handleReset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSpace, handleReset]);

  const clearHistory = () => {
    localStorage.removeItem(HISTORY_KEY);
    setHistory([]);
  };

  const clearPB = () => {
    localStorage.removeItem(PB_KEY);
    setPB(null);
  };

  // Derived values for DONE state
  const finalMemo = state === 'DONE' ? (execStartRef.current - memoStartRef.current) : memoMs;
  const finalExec = state === 'DONE' ? execMs : 0;
  const finalTotal = finalMemo + finalExec;

  // Phase colors
  const phaseColor =
    state === 'MEMORIZING' ? 'text-yellow-400' :
    state === 'EXECUTING' ? 'text-green-400' :
    state === 'DONE' ? 'text-blue-400' :
    'text-slate-400';

  const phaseLabel =
    state === 'MEMORIZING' ? '记忆中' :
    state === 'EXECUTING' ? '执行中' :
    state === 'DONE' ? '完成' :
    '准备';

  const spaceHint =
    state === 'IDLE' ? '按 SPACE 开始记忆' :
    state === 'MEMORIZING' ? '按 SPACE 开始执行' :
    state === 'EXECUTING' ? '按 SPACE 停止' :
    '按 SPACE 重置 / R 重置';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">

      {/* PB display */}
      {pb && (
        <div className="flex items-center gap-4 bg-slate-800 rounded-xl px-5 py-3 text-sm">
          <span className="text-yellow-400 font-semibold">🏆 PB</span>
          <span className="text-slate-300">总计 <span className="text-white font-mono font-bold">{formatTime(pb.totalMs)}</span></span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-300">记忆 <span className="text-white font-mono">{formatTime(pb.memoMs)}</span></span>
          <button onClick={clearPB} className="ml-auto text-slate-500 hover:text-red-400 text-xs transition-colors">清除</button>
        </div>
      )}

      {/* Main timer area */}
      <div className="bg-slate-800 rounded-2xl p-8 text-center space-y-4">

        {/* Phase badge */}
        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold border ${
          state === 'MEMORIZING' ? 'border-yellow-500/40 bg-yellow-500/10 text-yellow-400' :
          state === 'EXECUTING' ? 'border-green-500/40 bg-green-500/10 text-green-400' :
          state === 'DONE' ? 'border-blue-500/40 bg-blue-500/10 text-blue-400' :
          'border-slate-600 bg-slate-700/50 text-slate-400'
        }`}>
          <span className={`w-2 h-2 rounded-full ${
            state === 'MEMORIZING' ? 'bg-yellow-400 animate-pulse' :
            state === 'EXECUTING' ? 'bg-green-400 animate-pulse' :
            state === 'DONE' ? 'bg-blue-400' :
            'bg-slate-500'
          }`} />
          {phaseLabel}
          {newPB && state === 'DONE' && <span className="ml-1">🎉 新 PB!</span>}
        </div>

        {/* Big timer */}
        <div className={`font-mono font-bold tracking-tight ${phaseColor} ${
          state === 'IDLE' ? 'text-7xl text-slate-600' : 'text-8xl'
        }`}>
          {state === 'IDLE' && '0.00'}
          {state === 'MEMORIZING' && formatTime(elapsed)}
          {state === 'EXECUTING' && formatTime(elapsed)}
          {state === 'DONE' && formatTime(finalTotal)}
        </div>

        {/* Sub-times when EXECUTING or DONE */}
        {(state === 'EXECUTING' || state === 'DONE') && (
          <div className="flex items-center justify-center gap-6 text-base">
            <div className="text-center">
              <div className="text-slate-500 text-xs mb-0.5">记忆</div>
              <div className="font-mono text-yellow-400 font-semibold">{formatTime(finalMemo)}</div>
            </div>
            {state === 'DONE' && (
              <>
                <div className="text-slate-600">+</div>
                <div className="text-center">
                  <div className="text-slate-500 text-xs mb-0.5">执行</div>
                  <div className="font-mono text-green-400 font-semibold">{formatTime(finalExec)}</div>
                </div>
                <div className="text-slate-600">=</div>
                <div className="text-center">
                  <div className="text-slate-500 text-xs mb-0.5">总计</div>
                  <div className="font-mono text-blue-400 font-semibold">{formatTime(finalTotal)}</div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Space hint */}
        <div className="pt-2">
          <div className="inline-flex items-center gap-2 text-slate-400 text-sm">
            <kbd className="px-2 py-1 bg-slate-700 rounded text-xs font-mono text-slate-300 border border-slate-600">SPACE</kbd>
            <span>{spaceHint}</span>
          </div>
          {state !== 'IDLE' && (
            <div className="mt-1 inline-flex items-center gap-2 text-slate-500 text-xs ml-4">
              <kbd className="px-2 py-1 bg-slate-700 rounded text-xs font-mono text-slate-400 border border-slate-600">R</kbd>
              <span>重置</span>
            </div>
          )}
        </div>

        {/* Space / Reset buttons for mobile */}
        <div className="flex gap-3 justify-center pt-2">
          <button
            onClick={handleSpace}
            className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
              state === 'IDLE' ? 'bg-yellow-500 hover:bg-yellow-400 text-slate-900' :
              state === 'MEMORIZING' ? 'bg-green-500 hover:bg-green-400 text-slate-900' :
              state === 'EXECUTING' ? 'bg-blue-500 hover:bg-blue-400 text-white' :
              'bg-slate-600 hover:bg-slate-500 text-white'
            }`}
          >
            {state === 'IDLE' ? '开始记忆' :
             state === 'MEMORIZING' ? '开始执行' :
             state === 'EXECUTING' ? '停止' : '重置'}
          </button>
          {state !== 'IDLE' && (
            <button
              onClick={handleReset}
              className="px-4 py-2.5 rounded-xl font-semibold text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 transition-all"
            >
              重置
            </button>
          )}
        </div>
      </div>

      {/* Current scramble if available */}
      {scramble && (
        <div className="bg-slate-800/60 rounded-xl px-5 py-3 text-sm">
          <div className="text-slate-500 text-xs mb-1">当前打乱</div>
          <div className="font-mono text-slate-300 text-xs leading-relaxed break-all">{scramble}</div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-slate-300 font-semibold text-sm">历史记录</h3>
            <button
              onClick={clearHistory}
              className="text-slate-500 hover:text-red-400 text-xs transition-colors"
            >
              清除历史
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-800/80">
                  <th className="text-left px-4 py-2.5 text-slate-500 font-medium text-xs">时间</th>
                  <th className="text-right px-4 py-2.5 text-yellow-500 font-medium text-xs">记忆</th>
                  <th className="text-right px-4 py-2.5 text-green-500 font-medium text-xs">执行</th>
                  <th className="text-right px-4 py-2.5 text-blue-400 font-medium text-xs">总计</th>
                  <th className="text-center px-4 py-2.5 text-slate-500 font-medium text-xs">PB</th>
                </tr>
              </thead>
              <tbody>
                {history.map((r, i) => (
                  <tr
                    key={r.id}
                    className={`border-b border-slate-700/50 last:border-0 transition-colors ${
                      r.isPB ? 'bg-yellow-500/5' : i % 2 === 0 ? 'bg-slate-800/40' : ''
                    }`}
                  >
                    <td className="px-4 py-2.5 text-slate-500 text-xs">{formatDate(r.date)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-yellow-400 text-xs">{formatTime(r.memoMs)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-green-400 text-xs">{formatTime(r.execMs)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-blue-400 font-semibold text-sm">{formatTime(r.totalMs)}</td>
                    <td className="px-4 py-2.5 text-center text-sm">
                      {r.isPB ? '🏆' : <span className="text-slate-600">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {history.length === 0 && state === 'IDLE' && (
        <div className="text-center text-slate-600 text-sm py-4">
          还没有记录，开始第一次计时吧！
        </div>
      )}
    </div>
  );
}
