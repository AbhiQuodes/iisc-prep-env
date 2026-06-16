/**
 * @file src/components/study/MatrixNavigator.tsx
 * @description Visualizer for navigating large sets of questions (1 to 1,000). 
 * Leverages state caching, chunking, and statuses filtering.
 */

'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Layers, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import { LearningStatus } from '@/types';

interface MatrixNavigatorProps {
  totalQuestions: number;
  currentActiveIndex: number;
  questionStates: Record<string, LearningStatus>; // Keyed by serial index number or questionId
  onJumpToIndex: (index: number) => void;
}

export default function MatrixNavigator({
  totalQuestions,
  currentActiveIndex,
  questionStates,
  onJumpToIndex
}: MatrixNavigatorProps) {
  const [activeChunk, setActiveChunk] = useState<number>(0);
  const chunkSize = 100;
  const totalChunks = Math.ceil(totalQuestions / chunkSize);

  const chunkedIndices = useMemo(() => {
    const start = activeChunk * chunkSize;
    const end = Math.min(start + chunkSize, totalQuestions);
    const indices = [];
    for (let i = start; i < end; i++) {
      indices.push(i);
    }
    return indices;
  }, [activeChunk, totalQuestions]);

  return (
    <div className="premium-glass-panel rounded-2xl p-5 space-y-4 w-full max-w-4xl mx-auto">
      {/* Structural Filtering Control Deck */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3.5">
        <div className="flex items-center space-x-2 font-mono text-xs text-slate-300">
          <Layers className="w-4 h-4 text-indigo-400" />
          <span>INDEX ARCHITECTURE PERSPECTIVE</span>
        </div>
        <div className="flex items-center space-x-2">
          <label className="text-xs font-mono text-slate-400">Jump Chunk:</label>
          <select
            value={activeChunk}
            onChange={(e) => setActiveChunk(Number(e.target.value))}
            className="bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500"
          >
            {Array.from({ length: totalChunks }).map((_, idx) => (
              <option key={idx} value={idx}>
                Questions {idx * chunkSize + 1} - {Math.min((idx + 1) * chunkSize, totalQuestions)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary Matrix Grid Core */}
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 max-h-[220px] overflow-y-auto pr-1">
        {chunkedIndices.map((idx) => {
          const status = questionStates[idx] || 'unattempted';
          const isActive = idx === currentActiveIndex;

          let borderStatusClass = 'border-white/5 bg-slate-900/40 text-slate-400';
          if (status === 'learned') borderStatusClass = 'border-emerald-500/20 bg-emerald-950/10 text-emerald-400';
          if (status === 'need_to_learn') borderStatusClass = 'border-rose-500/20 bg-rose-950/10 text-rose-400';
          if (isActive) borderStatusClass = 'border-blue-500 ring-1 ring-blue-500 bg-blue-950/30 text-blue-300';

          return (
            <button
              key={idx}
              onClick={() => onJumpToIndex(idx)}
              className={`py-2 text-center text-xs font-mono rounded-lg border font-semibold transition-all hover:border-white/30 ${borderStatusClass}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Inline Legend Reference Parameters */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-slate-400 pt-1.5 border-t border-white/5">
        <div className="flex items-center gap-1"><HelpCircle className="w-3.5 h-3.5 text-slate-500" /> Unattempted</div>
        <div className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Learned</div>
        <div className="flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Need To Learn</div>
      </div>
    </div>
  );
}