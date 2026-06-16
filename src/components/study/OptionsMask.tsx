/**
 * @file src/components/study/OptionsMask.tsx
 * @description Renders a variable count of multiple-choice options (1 to 4) 
 * based on student customization parameters. Features sleek micro-interactions.
 */

'use client';

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';

interface OptionsMaskProps {
  options: string[];
  correctAnswer: string;
  preferredOptionCount: number; // 1, 2, 3, or 4
  selectedOption: string | null;
  onSelectOption: (option: string) => void;
  disabled: boolean;
}

export default function OptionsMask({
  options,
  correctAnswer,
  preferredOptionCount,
  selectedOption,
  onSelectOption,
  disabled
}: OptionsMaskProps) {
  
  // Dynamically filter options based on student preference
  const visibleOptions = useMemo(() => {
    if (preferredOptionCount >= 4) return options;
    
    // Always preserve the correct answer in the visible array
    const distractors = options.filter(opt => opt !== correctAnswer);
    const elementsToTake = Math.max(0, preferredOptionCount - 1);
    const slicedDistractors = distractors.slice(0, elementsToTake);
    
    // Combine and shuffle slightly to avoid fixing the correct answer at index 0
    return [...slicedDistractors, correctAnswer].sort();
  }, [options, correctAnswer, preferredOptionCount]);

  return (
    <div className="space-y-3 w-full">
      <AnimatePresence mode="popLayout">
        {visibleOptions.map((option, index) => {
          const isSelected = selectedOption === option;
          const isCorrect = option === correctAnswer;
          const showSuccessState = disabled && isCorrect;
          const showFailureState = disabled && isSelected && !isCorrect;

          return (
            <motion.button
              key={option}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.24, delay: index * 0.04, ease: 'easeOut' }}
              disabled={disabled}
              onClick={() => onSelectOption(option)}
              className={`interactive-option-node w-full flex items-center justify-between p-4 rounded-xl text-left font-medium text-slate-200 transition-all focus:outline-none ${
                isSelected ? 'ring-2 ring-blue-500 bg-blue-950/30' : ''
              } ${showSuccessState ? 'border-emerald-500/50 bg-emerald-950/20 text-emerald-300' : ''} ${
                showFailureState ? 'border-rose-500/50 bg-rose-950/20 text-rose-300' : ''
              }`}
            >
              <div className="flex items-center space-x-4 pr-4">
                <span className={`text-xs font-mono px-2 py-1 rounded bg-slate-800 tracking-wider ${
                  showSuccessState ? 'bg-emerald-900/50 text-emerald-400' : ''
                } ${showFailureState ? 'bg-rose-900/50 text-rose-400' : ''}`}>
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="text-sm md:text-base leading-relaxed">{option}</span>
              </div>

              <div className="flex-shrink-0">
                {showSuccessState && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                {showFailureState && <XCircle className="w-5 h-5 text-rose-400" />}
              </div>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}