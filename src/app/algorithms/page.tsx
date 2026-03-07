'use client';

import { useState, useMemo } from 'react';
import AlgorithmCard from '@/components/AlgorithmCard';
import { m2Algorithms, opAlgorithms, parityAlgorithms, filterAlgorithms, Algorithm } from '@/lib/algorithms';

type Tab = 'M2' | 'OP' | 'Parity';

export default function AlgorithmsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('M2');
  const [searchQuery, setSearchQuery] = useState('');

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'M2', label: 'M2棱块', count: m2Algorithms.length },
    { id: 'OP', label: 'OP角块', count: opAlgorithms.length },
    { id: 'Parity', label: '奇偶校验', count: parityAlgorithms.length },
  ];

  const baseAlgorithms: Algorithm[] = useMemo(() => {
    switch (activeTab) {
      case 'M2':
        return m2Algorithms;
      case 'OP':
        return opAlgorithms;
      case 'Parity':
        return parityAlgorithms.map(p => ({
          id: p.id,
          type: 'Parity' as const,
          letterPair: '—',
          bufferLetter: '—',
          targetLetter: '—',
          position: p.name,
          alg: p.alg,
          fullAlg: p.alg,
          description: p.description,
        }));
    }
  }, [activeTab]);

  const filteredAlgorithms = useMemo(() => {
    return filterAlgorithms(baseAlgorithms, searchQuery);
  }, [baseAlgorithms, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">公式库</h1>
        <p className="text-gray-500 dark:text-gray-400">
          BLD（盲拧）公式 — M2棱块法 · OP角块法 · 奇偶校验
        </p>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 mb-6 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setSearchQuery('');
            }}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {tab.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${
              activeTab === tab.id
                ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search box */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder={'搜索字母对、位置或公式…（如 "AC"、"UFR" 或 "M2"）'}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Method description */}
      {activeTab === 'M2' && !searchQuery && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6 text-sm text-blue-800 dark:text-blue-200">
          <strong>M2棱块法：</strong>Buffer位置为 <span className="font-mono bg-blue-100 dark:bg-blue-900 px-1 rounded">UF</span>（Speffz: B）。
          每次将目标棱块与buffer对换，使用 M2 作为核心交换。
        </div>
      )}
      {activeTab === 'OP' && !searchQuery && (
        <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-4 mb-6 text-sm text-purple-800 dark:text-purple-200">
          <strong>OP角块法（Old Pochmann）：</strong>Buffer位置为 <span className="font-mono bg-purple-100 dark:bg-purple-900 px-1 rounded">UFR</span>（Speffz: A）。
          使用 Setup → Y-Perm/T-Perm → Setup⁻¹ 结构进行对换。
        </div>
      )}
      {activeTab === 'Parity' && !searchQuery && (
        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4 mb-6 text-sm text-orange-800 dark:text-orange-200">
          <strong>奇偶校验：</strong>当棱块或角块的置换数量为奇数时，需要额外的奇偶校验公式来修正。
          通常在最后一个字母对时使用。
        </div>
      )}

      {/* Result count */}
      <div className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        {searchQuery
          ? `找到 ${filteredAlgorithms.length} 个结果`
          : `共 ${filteredAlgorithms.length} 个公式`}
      </div>

      {/* Algorithm grid */}
      {filteredAlgorithms.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredAlgorithms.map((alg) => (
            <AlgorithmCard key={alg.id} algorithm={alg} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-gray-500 dark:text-gray-400 text-lg font-medium mb-1">没有找到匹配的公式</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm">试试不同的搜索词</p>
          <button
            onClick={() => setSearchQuery('')}
            className="mt-4 px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            清除搜索
          </button>
        </div>
      )}
    </div>
  );
}
