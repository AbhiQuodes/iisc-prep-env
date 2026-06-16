/**
 * @file src/components/notebook/NotebookPage.tsx
 * @description Single-page presentation node layout for the physical simulation environment.
 */

'use client';

import React from 'react';
import { Question } from '@/types';

interface NotebookPageProps {
  question: Question | null;
  sequenceNumber: number;
  pageSide: 'left' | 'right';
  comment?: string;
}

export default function NotebookPage({ question, sequenceNumber, pageSide, comment }: NotebookPageProps) {
  if (!question) {
    return (
      <div className={`bg-[#fcfbf7] p-8 h-full flex items-center justify-center shadow-inner ${
        pageSide === 'left' ? 'rounded-l-xl border-r border-stone-200' : 'rounded-r-xl'
      }`}>
        <p className="text-stone-400 font-serif italic text-sm">End of Section Portfolio</p>
      </div>
    );
  }

  return (
    <div className={`bg-[#fcfbf7] p-8 h-full flex flex-col justify-between text-stone-800 shadow-inner overflow-y-auto ${
      pageSide === 'left' ? 'rounded-l-xl border-r border-stone-200' : 'rounded-r-xl'
    }`}>
      <div className="space-y-5">
        <div className="flex justify-between items-center border-b border-stone-200 pb-2">
          <span className="text-[10px] font-mono font-bold text-stone-400 tracking-widest">
            ITEM SYSTEM ID: #{sequenceNumber}
          </span>
          <span className="text-[10px] font-mono uppercase bg-stone-200/60 px-2 py-0.5 rounded text-stone-600">
            {question.category}
          </span>
        </div>

        <h3 className="text-base md:text-lg font-serif font-bold text-stone-900 leading-relaxed tracking-wide">
          {question.text}
        </h3>

        <div className="pt-3 border-t border-dashed border-stone-300 space-y-2">
          <span className="text-[11px] font-mono font-bold text-emerald-800 tracking-wider block">
            VERIFIED CONFIGURATION TARGET:
          </span>
          <div className="text-sm font-medium text-stone-800 bg-emerald-50/70 border border-emerald-200/60 p-3 rounded-lg leading-relaxed">
            {question.correctAnswer}
          </div>
        </div>

        {comment && (
          <div className="mt-4 p-3 bg-amber-50/50 border border-amber-200/40 rounded-lg">
            <span className="text-[10px] font-mono font-bold text-amber-800 block mb-1">USER ANNOTATION:</span>
            <p className="text-xs font-mono text-stone-700 leading-relaxed italic">"{comment}"</p>
          </div>
        )}
      </div>

      <div className="text-center font-mono text-[11px] text-stone-400 pt-4 border-t border-stone-100">
        PAGE {sequenceNumber}
      </div>
    </div>
  );
}