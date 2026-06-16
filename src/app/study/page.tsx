/**
 * @file src/app/study/page.tsx
 * @description Core testing environment wired directly to MongoDB data.
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import QuestionCard from '@/components/study/QuestionCard';
import MatrixNavigator from '@/components/study/MatrixNavigator';
import { useCognitiveTimer } from '@/hooks/useCognitiveTimer';
import { useIndexedDB } from '@/hooks/useIndexedDB';
import { Question, UserRatingCategory, LearningStatus } from '@/types';

export default function StudyEnvironmentPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [preferredOptions, setPreferredOptions] = useState<number>(4);
  const [globalStates, setGlobalStates] = useState<Record<string, LearningStatus>>({});
  
  const { startTimer, stopTimerAndEvaluate } = useCognitiveTimer(15000);
  const { upsertQuestionState, getAllStatesMap } = useIndexedDB();

  // 1. Fetch Real Data from MongoDB
  useEffect(() => {
    const fetchRealData = async () => {
      try {
        const response = await fetch('/api/questions');
        const data = await response.json();
        if (data.questions && data.questions.length > 0) {
          setQuestions(data.questions);
        }
      } catch (error) {
        console.error('Error fetching questions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRealData();
  }, []);

  // 2. Initialize timer and local states when changing questions
  useEffect(() => {
    if (questions.length > 0) {
      startTimer();
      getAllStatesMap().then(setGlobalStates);
    }
  }, [currentIndex, startTimer, getAllStatesMap, questions.length]);

  const activeQuestion = questions[currentIndex];

  const handleAnswerSubmit = useCallback(async (isCorrect: boolean, responseTimeMs: number) => {
    if (!activeQuestion) return;
    const { isHesitant } = stopTimerAndEvaluate(isCorrect);
    const newStatus: LearningStatus = isCorrect ? 'learned' : 'need_to_learn';

    setGlobalStates(prev => ({ ...prev, [activeQuestion.id]: newStatus }));

    await upsertQuestionState(activeQuestion.id, {
      status: newStatus,
      responseTimeMs,
      isHesitant,
    });
  }, [activeQuestion?.id, stopTimerAndEvaluate, upsertQuestionState]);

  const handleRatingChange = useCallback((rating: UserRatingCategory) => {
    if (!activeQuestion) return;
    upsertQuestionState(activeQuestion.id, { userRating: rating });
  }, [activeQuestion?.id, upsertQuestionState]);

  const handleCommentSave = useCallback((comment: string) => {
    if (!activeQuestion) return;
    upsertQuestionState(activeQuestion.id, { personalComments: comment });
  }, [activeQuestion?.id, upsertQuestionState]);

  // Loading State UI
  if (isLoading) {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center text-slate-500 font-mono text-sm space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
        <p>Loading Workspace Matrix...</p>
      </div>
    );
  }

  // Empty State UI (If no questions in DB)
  if (questions.length === 0) {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center text-slate-500 font-mono text-sm space-y-2">
        <p>No active data found in the cloud.</p>
        <p>Please upload your Markdown file in the Data Ingestion tab.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 premium-glass-panel p-4 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Adaptive Terminal</h2>
          <p className="text-xs font-mono text-slate-400">Configure your visual cognitive load.</p>
        </div>
        
        <div className="flex items-center space-x-3 bg-slate-900/50 p-1.5 rounded-xl border border-white/5">
          {[1, 2, 3, 4].map(num => (
            <button
              key={num}
              onClick={() => setPreferredOptions(num)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                preferredOptions === num 
                  ? 'bg-slate-700/60 text-slate-200 border border-slate-500/50 shadow-[0_4px_12px_rgba(0,0,0,0.1)]' 
                  : 'text-slate-500 hover:text-slate-300 border border-transparent'
              }`}
            >
              {num} OPT
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          <QuestionCard
            question={activeQuestion}
            preferredOptionCount={preferredOptions}
            currentIndex={currentIndex}
            totalQuestions={questions.length}
            onAnswerSubmit={handleAnswerSubmit}
            onRatingChange={handleRatingChange}
            onCommentSave={handleCommentSave}
          />
        </motion.div>
      </AnimatePresence>

      <div className="pt-8">
        <MatrixNavigator
          totalQuestions={questions.length}
          currentActiveIndex={currentIndex}
          questionStates={globalStates}
          onJumpToIndex={setCurrentIndex}
        />
      </div>
    </div>
  );
}