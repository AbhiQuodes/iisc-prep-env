/**
 * @file src/components/notebook/PageFlipper.tsx
 * @description Mimics standard paper-bound physical components. Employs 
 * hardware-accelerated 3D transforms alongside comment injection panels.
 */

'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, BookOpen, Edit3 } from 'lucide-react';
import { Question } from '@/types';

interface PageFlipperProps {
  questions: Question[];
  savedComments: Record<string, string>;
  onSaveComment: (questionId: string, comment: string) => void;
}

export default function PageFlipper({
  questions,
  savedComments,
  onSaveComment
}: PageFlipperProps) {
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);

  const totalPages = Math.ceil(questions.length / 2);
  
  const leftQuestion = questions[currentPageIndex * 2];
  const rightQuestion = questions[currentPageIndex * 2 + 1];

  const handleFlipForward = () => {
    if (currentPageIndex < totalPages - 1) {
      setIsFlipped(true);
      setTimeout(() => {
        setCurrentPageIndex((prev) => prev + 1);
        setIsFlipped(false);
      }, 300);
    }
  };

  const handleFlipBackward = () => {
    if (currentPageIndex > 0) {
      setIsFlipped(true);
      setTimeout(() => {
        setCurrentPageIndex((prev) => prev - 1);
        setIsFlipped(false);
      }, 300);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="premium-glass-panel p-12 text-center rounded-2xl max-w-xl mx-auto">
        <BookOpen className="w-12 h-12 text-slate-500 mx-auto mb-4" />
        <p className="text-slate-300">No structured questions available in the revision queue.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 select-none">
      {/* Sequential Presentation Environment Container */}
      <div className="notebook-container min-h-[550px] bg-amber-50/5 rounded-2xl p-4 shadow-2xl relative border border-white/5">
        {/* Animated Central Binding Spine */}
        <div className="absolute left-1/2 top-0 bottom-0 w-4 bg-gradient-to-r from-stone-800/40 via-stone-900/80 to-stone-800/40 z-30 shadow-xl border-x border-stone-950/20 transform -translate-x-1/2 rounded" />

        <div className={`grid grid-cols-2 h-[520px] transition-transform duration-300 ${
          isFlipped ? 'scale-[0.99] blur-[0.5px]' : 'scale-100'
        }`}>
          {/* Left Hand Sequential Page Asset */}
          <div className="bg-[#fcfbf7] border-r border-stone-200 rounded-l-xl p-6 overflow-y-auto text-slate-800 flex flex-col justify-between shadow-inner">
            {leftQuestion ? (
              <div className="space-y-4">
                <span className="text-xs font-mono font-bold text-stone-400 tracking-wider">
                  SEQ ID: #{currentPageIndex * 2 + 1}
                </span>
                <h3 className="text-base md:text-lg font-serif font-bold text-stone-900 leading-relaxed">
                  {leftQuestion.text}
                </h3>
                <div className="pt-2 border-t border-dashed border-stone-300">
                  <span className="text-xs font-mono font-bold text-emerald-700 block mb-1">CORRECT CONFIGURATION:</span>
                  <p className="text-sm font-medium text-stone-800 bg-emerald-50 border border-emerald-100 p-2.5 rounded">
                    {leftQuestion.correctAnswer}
                  </p>
                </div>

                {/* Inline Comment Panel */}
                <div className="mt-4 pt-2">
                  <button 
                    onClick={() => setActiveCommentId(activeCommentId === leftQuestion.id ? null : leftQuestion.id)}
                    className="flex items-center text-xs text-stone-500 hover:text-stone-800 gap-1 font-mono"
                  >
                    <Edit3 className="w-3 h-3" /> Note ({savedComments[leftQuestion.id] ? 'Saved' : 'Empty'})
                  </button>
                  {activeCommentId === leftQuestion.id && (
                    <textarea
                      defaultValue={savedComments[leftQuestion.id] || ''}
                      onBlur={(e) => onSaveComment(leftQuestion.id, e.target.value)}
                      placeholder="Add handwritten notes analog format reference..."
                      className="w-full mt-2 bg-stone-50 border border-stone-300 rounded p-2 text-xs font-mono text-stone-800 focus:outline-none focus:ring-1 focus:ring-stone-400"
                      rows={2}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="text-stone-400 text-sm">End of record block.</div>
            )}
            <div className="text-center font-mono text-xs text-stone-400 pt-4">
              PAGE {currentPageIndex * 2 + 1}
            </div>
          </div>

          {/* Right Hand Sequential Page Asset */}
          <div className="bg-[#fcfbf7] rounded-r-xl p-6 overflow-y-auto text-slate-800 flex flex-col justify-between shadow-inner">
            {rightQuestion ? (
              <div className="space-y-4">
                <span className="text-xs font-mono font-bold text-stone-400 tracking-wider">
                  SEQ ID: #{currentPageIndex * 2 + 2}
                </span>
                <h3 className="text-base md:text-lg font-serif font-bold text-stone-900 leading-relaxed">
                  {rightQuestion.text}
                </h3>
                <div className="pt-2 border-t border-dashed border-stone-300">
                  <span className="text-xs font-mono font-bold text-emerald-700 block mb-1">CORRECT CONFIGURATION:</span>
                  <p className="text-sm font-medium text-stone-800 bg-emerald-50 border border-emerald-100 p-2.5 rounded">
                    {rightQuestion.correctAnswer}
                  </p>
                </div>

                {/* Inline Comment Panel */}
                <div className="mt-4 pt-2">
                  <button 
                    onClick={() => setActiveCommentId(activeCommentId === rightQuestion.id ? null : rightQuestion.id)}
                    className="flex items-center text-xs text-stone-500 hover:text-stone-800 gap-1 font-mono"
                  >
                    <Edit3 className="w-3 h-3" /> Note ({savedComments[rightQuestion.id] ? 'Saved' : 'Empty'})
                  </button>
                  {activeCommentId === rightQuestion.id && (
                    <textarea
                      defaultValue={savedComments[rightQuestion.id] || ''}
                      onBlur={(e) => onSaveComment(rightQuestion.id, e.target.value)}
                      placeholder="Add handwritten notes analog format reference..."
                      className="w-full mt-2 bg-stone-50 border border-stone-300 rounded p-2 text-xs font-mono text-stone-800 focus:outline-none focus:ring-1 focus:ring-stone-400"
                      rows={2}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="text-stone-300 text-sm flex items-center justify-center h-full font-serif italic">
                End of Section Portfolio
              </div>
            )}
            <div className="text-center font-mono text-xs text-stone-400 pt-4">
              PAGE {currentPageIndex * 2 + 2}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Foot Controls */}
      <div className="flex items-center justify-between font-mono px-2">
        <button
          onClick={handleFlipBackward}
          disabled={currentPageIndex === 0 || isFlipped}
          className="flex items-center space-x-2 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 disabled:opacity-30 disabled:hover:bg-white/5 py-2 px-4 rounded-xl text-xs md:text-sm transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>PREVIOUS FOLIO</span>
        </button>

        <span className="text-xs text-slate-400 bg-slate-900/50 px-3 py-1.5 rounded-lg border border-white/5">
          FOLIO UNIT {currentPageIndex + 1} / {totalPages}
        </span>

        <button
          onClick={handleFlipForward}
          disabled={currentPageIndex >= totalPages - 1 || isFlipped}
          className="flex items-center space-x-2 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 disabled:opacity-30 disabled:hover:bg-white/5 py-2 px-4 rounded-xl text-xs md:text-sm transition-all"
        >
          <span>FLIP NEXT</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}