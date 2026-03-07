'use client';

import { Algorithm, algToUrl } from '@/lib/algorithms';
import { useState } from 'react';

interface AlgorithmCardProps {
  algorithm: Algorithm;
}

export default function AlgorithmCard({ algorithm }: AlgorithmCardProps) {
  const [copied, setCopied] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(algorithm.fullAlg);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for browsers without clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = algorithm.fullAlg;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const demoUrl = algToUrl(algorithm.fullAlg);

  const typeColors: Record<string, string> = {
    M2: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    OP: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    Parity: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow duration-200">
      {/* Header: letter pair + type badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-wider">
            {algorithm.letterPair.split('').join(' → ')}
          </span>
        </div>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${typeColors[algorithm.type] ?? ''}`}>
          {algorithm.type}
        </span>
      </div>

      {/* Position */}
      <div className="mb-2">
        <span className="text-sm text-gray-500 dark:text-gray-400 font-mono">
          {algorithm.position}
        </span>
        {algorithm.description && (
          <span className="text-xs text-gray-400 dark:text-gray-500 ml-2">
            — {algorithm.description}
          </span>
        )}
      </div>

      {/* Algorithm notation */}
      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 mb-3 min-h-[3rem] flex items-center">
        <p className="font-mono text-sm text-gray-800 dark:text-gray-200 leading-relaxed break-all">
          {algorithm.fullAlg || <span className="text-gray-400 italic">—</span>}
        </p>
      </div>

      {/* Setup / Main / Teardown breakdown (only if has setup) */}
      {algorithm.setup && (
        <div className="flex gap-1 mb-3 text-xs flex-wrap">
          {algorithm.setup && (
            <span className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-0.5 rounded font-mono">
              Setup: {algorithm.setup}
            </span>
          )}
          <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded font-mono">
            Perm
          </span>
          {algorithm.teardown && (
            <span className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-2 py-0.5 rounded font-mono">
              Undo: {algorithm.teardown}
            </span>
          )}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleCopy}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            copied
              ? 'bg-green-500 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          {copied ? (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              已复制
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              复制
            </>
          )}
        </button>
        <button
          onClick={() => setShowDemo(!showDemo)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {showDemo ? '关闭演示' : '演示'}
        </button>
      </div>

      {/* Demo embed iframe */}
      {showDemo && (
        <div className="mt-3">
          <iframe
            src={`${demoUrl}&view=embed`}
            style={{
              width: '100%',
              height: '300px',
              borderRadius: '0.5rem',
              border: 'none',
            }}
            loading="lazy"
            title={`Algorithm demo for ${algorithm.letterPair}`}
          />
        </div>
      )}
    </div>
  );
}
