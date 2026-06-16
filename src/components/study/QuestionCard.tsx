/**
 * @file src/components/study/QuestionCard.tsx
 * @description Single-item focus view executing dual-bin rating tracking, 
 * cognitive timing state visualization, custom categorization, and notation entries.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, Clock, Zap, MessageSquare } from 'lucide-react';
import OptionsMask from './OptionsMask';
import { Question, UserRatingCategory } from '@/types';

interface QuestionCardProps {
  question: Question;
  preferredOptionCount: number;
  currentIndex: number;
  totalQuestions: number;
  onAnswerSubmit: (isCorrect: boolean, responseTimeMs: number) => void;
  onRatingChange: (rating: UserRatingCategory) => void;
  onCommentSave: (comment: string) => void;
  initialRating?: UserRatingCategory | null;
  initialComment?: string;
}

export default function QuestionCard({
  question,
  preferredOptionCount,
  currentIndex,
  totalQuestions,
  onAnswerSubmit,
  onRatingChange,
  onCommentSave,
  initialRating = null,
  initialComment = ''
}: QuestionCardProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [rating, setRating] = useState<UserRatingCategory | null>(initialRating);
  const [comment, setComment] = useState<string>(initialComment);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [elaspedTimer, setElapsedTimer] = useState<number>(0);

  // Sync internal states when changing active questions
  useEffect(() => {
    setSelectedOption(null);
    setIsSubmitted(false);
    setRating(initialRating);
    setComment(initialComment);
    setStartTime(Date.now());
    setElapsedTimer(0);
  }, [question, initialRating, initialComment]);

  // Focus-optimizing inline running stopwatch
  useEffect(() => {
    if (isSubmitted) return;
    const interval = setInterval(() => {
      setElapsedTimer(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, isSubmitted]);

  const handleOptionSelect = (option: string) => {
    if (isSubmitted) return;
    setSelectedOption(option);
    setIsSubmitted(true);
    
    const endTIme = Date.now();
    const duration = endTIme - startTime;
    const correct = option === question.correctAnswer;
    onAnswerSubmit(correct, duration);
  };

  const handleRatingSelect = (selectedRating: UserRatingCategory) => {
    setRating(selectedRating);
    onRatingChange(selectedRating);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className="premium-glass-panel w-full max-w-4xl mx-auto rounded-2xl p-6 md:p-8 space-y-6"
    >
      {/* Question Header Metadata Tracking */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center space-x-2 text-slate-400 text-xs md:text-sm font-mono">
          <HelpCircle className="w-4 h-4 text-blue-400" />
          <span>QUESTION {currentIndex + 1} OF {totalQuestions}</span>
        </div>
        <div className="flex items-center space-x-4 font-mono text-xs md:text-sm">
          <span className="text-slate-400 capitalize bg-white/5 px-2.5 py-1 rounded-md">
            {question.category}
          </span>
          <div className="flex items-center space-x-1.5 text-amber-400/90">
            <Clock className="w-4 h-4" />
            <span>{elaspedTimer}s</span>
          </div>
        </div>
      </div>

      {/* Main Question Body Prompt */}
      <div className="space-y-2">
        <h2 className="text-lg md:text-xl font-medium leading-relaxed text-slate-100">
          {question.text}
        </h2>
      </div>

      {/* Interactive Options Engine */}
      <OptionsMask
        options={question.options}
        correctAnswer={question.correctAnswer}
        preferredOptionCount={preferredOptionCount}
        selectedOption={selectedOption}
        onSelectOption={handleOptionSelect}
        disabled={isSubmitted}
      />

      {/* Adaptive Workspace Configuration Panels */}
      {isSubmitted && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="border-t border-white/5 pt-6 space-y-6 overflow-hidden"
        >
          {/* Metadata Categorization Matrix */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-400 tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> RATE QUESTION RETENTION PROFILE
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(['easy', 'medium', 'hard', 'need_to_learn'] as UserRatingCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleRatingSelect(cat)}
                  className={`py-2 px-3 text-xs rounded-lg font-medium border capitalize transition-all ${
                    rating === cat
                      ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                      : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'
                  }`}
                >
                  {cat.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Personal Retention Annotations Textarea */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-400 tracking-wider flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> PERSONAL COMMENTS & MEMORY ANCHORS
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onBlur={() => onCommentSave(comment)}
              placeholder="Type conceptual patterns, short notes, or memory tags here..."
              rows={3}
              className="w-full bg-slate-950/40 border border-white/10 rounded-xl p-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/50 resize-none transition-colors"
            />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}