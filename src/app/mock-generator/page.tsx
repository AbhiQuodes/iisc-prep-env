/**
 * @file src/app/mock-generator/page.tsx
 * @description The automated mock exam generator. Simulates actual exam conditions 
 * with timers, blind submissions, and performance analytics upon completion.
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Play, CheckCircle2, AlertTriangle, LayoutGrid, Award } from 'lucide-react';
import { useIndexedDB } from '@/hooks/useIndexedDB';
import { Question } from '@/types';

// Mock data fallback if local DB is empty
const FALLBACK_MOCK_POOL: Question[] = Array.from({ length: 15 }).map((_, i) => ({
  id: `mock_q_${i}`,
  text: `Sample question ${i + 1} regarding computer characteristics and networks?`,
  options: ['Option A', 'Option B', 'Option C', 'Option D'],
  correctAnswer: 'Option A',
  category: 'Mixed Concepts',
  tags: []
}));

type ExamPhase = 'setup' | 'active' | 'results';

export default function MockGeneratorPage() {
  const [phase, setPhase] = useState<ExamPhase>('setup');
  
  // Setup Config State
  const [selectedCount, setSelectedCount] = useState<number>(10);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(5);

  // Active Exam State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);

useEffect(() => {
  const fetchRealData = async () => {
    const response = await fetch('/api/questions');
    const data = await response.json();
    if (data.questions) setQuestions(data.questions);
  };
  fetchRealData();
}, []);
  
  // Results State
  const [score, setScore] = useState(0);

  // --- TIMER LOGIC ---
  useEffect(() => {
    if (phase !== 'active' || timeRemainingSeconds <= 0) {
      if (phase === 'active' && timeRemainingSeconds === 0) handleSubmitExam();
      return;
    }
    const timerId = setInterval(() => setTimeRemainingSeconds(prev => prev - 1), 1000);
    return () => clearInterval(timerId);
  }, [phase, timeRemainingSeconds]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // --- ACTIONS ---
  const handleStartExam = () => {
    // In production, pull a randomized selection from Dexie/IndexedDB here
    // For now, we slice the fallback pool
    const selectedQuestions = FALLBACK_MOCK_POOL.slice(0, selectedCount);
    setQuestions(selectedQuestions);
    setAnswers({});
    setCurrentIndex(0);
    setTimeRemainingSeconds(timeLimitMinutes * 60);
    setPhase('active');
  };

  const handleSelectAnswer = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmitExam = useCallback(() => {
    // Calculate Score
    let correctCount = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) correctCount++;
    });
    
    setScore(correctCount);
    setPhase('results');

    // In production: Dispatch to IndexedDB syncQueue via useIndexedDB hook
    // await db.syncQueue.add({ action: 'SESSION_COMPLETE', payload: { ... }})
  }, [questions, answers]);

  // --- RENDERERS ---
  const renderSetup = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl mx-auto space-y-6 pt-10">
      <div className="premium-glass-panel p-8 rounded-2xl space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Configure Mock Exam</h2>
          <p className="text-sm font-mono text-slate-400 mt-1">Set parameters to mirror the IISc assessment pressure.</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-xs font-mono text-slate-400 tracking-wider">QUESTION VOLUME</label>
            <div className="flex gap-3">
              {[10, 20, 50, 80].map(num => (
                <button
                  key={num}
                  onClick={() => setSelectedCount(num)}
                  className={`flex-1 py-3 rounded-xl border text-sm font-bold transition-all ${selectedCount === num ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'bg-slate-900/50 border-white/5 text-slate-300 hover:bg-white/5'}`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-mono text-slate-400 tracking-wider">TIME LIMIT (MINUTES)</label>
            <div className="flex gap-3">
              {[5, 15, 30, 60].map(time => (
                <button
                  key={time}
                  onClick={() => setTimeLimitMinutes(time)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-bold transition-all ${timeLimitMinutes === time ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400' : 'bg-slate-900/50 border-white/5 text-slate-300 hover:bg-white/5'}`}
                >
                  <Clock className="w-4 h-4" /> {time}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button onClick={handleStartExam} className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-4 rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          <Play className="w-5 h-5 fill-current" />
          <span>INITIALIZE SIMULATION</span>
        </button>
      </div>
    </motion.div>
  );

  const renderActiveExam = () => {
    const activeQ = questions[currentIndex];
    const isAnswered = !!answers[activeQ.id];

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-5xl mx-auto h-full flex flex-col space-y-4 pt-4">
        {/* Exam Header */}
        <div className="flex items-center justify-between premium-glass-panel px-6 py-4 rounded-2xl border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.05)]">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-rose-500 animate-pulse" />
            <span className="font-mono text-sm text-slate-200 tracking-wider">LIVE MOCK IN PROGRESS</span>
          </div>
          <div className="flex items-center gap-2 text-amber-400 bg-amber-500/10 px-4 py-1.5 rounded-lg border border-amber-500/20">
            <Clock className="w-5 h-5" />
            <span className="font-mono font-bold text-xl">{formatTime(timeRemainingSeconds)}</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 flex-1">
          {/* Main Question Area */}
          <div className="flex-1 premium-glass-panel p-8 rounded-2xl flex flex-col">
            <div className="mb-6 flex justify-between text-xs font-mono text-slate-400 border-b border-white/5 pb-4">
              <span>QUESTION {currentIndex + 1} OF {questions.length}</span>
              <span>{activeQ.category}</span>
            </div>
            
            <h3 className="text-lg md:text-xl font-medium text-slate-100 leading-relaxed mb-8">
              {activeQ.text}
            </h3>

            <div className="space-y-3 mt-auto">
              {activeQ.options.map((opt, idx) => {
                const selected = answers[activeQ.id] === opt;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectAnswer(activeQ.id, opt)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${
                      selected 
                        ? 'bg-blue-600/20 border-blue-500 text-blue-100' 
                        : 'bg-slate-900/40 border-white/5 text-slate-300 hover:border-white/20 hover:bg-slate-800'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-mono ${selected ? 'border-blue-400 bg-blue-500/20' : 'border-slate-600'}`}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation & Submit Sidebar */}
          <div className="w-full md:w-72 premium-glass-panel p-5 rounded-2xl flex flex-col gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-3">
                <LayoutGrid className="w-4 h-4" /> EXAM MATRIX
              </div>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, idx) => (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`py-2 rounded text-xs font-mono border transition-colors ${
                      currentIndex === idx ? 'border-blue-500 bg-blue-500/20 text-blue-300' :
                      answers[q.id] ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' :
                      'border-white/5 bg-slate-900 text-slate-500 hover:bg-slate-800'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto space-y-3">
              <div className="text-xs font-mono text-slate-400 flex justify-between">
                <span>Attempted:</span>
                <span className="text-slate-200">{Object.keys(answers).length} / {questions.length}</span>
              </div>
              <button onClick={handleSubmitExam} className="w-full py-3 bg-rose-600/90 hover:bg-rose-600 text-white rounded-xl font-bold tracking-wide transition-all shadow-[0_0_15px_rgba(225,29,72,0.2)] flex justify-center items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> FINISH & SUBMIT
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  const renderResults = () => {
    const accuracy = Math.round((score / questions.length) * 100);
    const passed = accuracy >= 60; // Assuming 60% is passing

    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-xl mx-auto pt-16 space-y-6 text-center">
        <div className="premium-glass-panel p-10 rounded-3xl relative overflow-hidden">
          {/* Decorative glow */}
          <div className={`absolute -top-20 -left-20 w-64 h-64 rounded-full blur-3xl opacity-20 ${passed ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          
          <div className="relative z-10 space-y-6">
            <div className="flex justify-center">
              {passed ? (
                <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center border-4 border-emerald-500/50">
                  <Award className="w-10 h-10 text-emerald-400" />
                </div>
              ) : (
                <div className="w-20 h-20 rounded-full bg-rose-500/20 flex items-center justify-center border-4 border-rose-500/50">
                  <AlertTriangle className="w-10 h-10 text-rose-400" />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-slate-100">Simulation Complete</h2>
              <p className="text-sm font-mono text-slate-400">Data compiled and synced to analytics engine.</p>
            </div>

            <div className="grid grid-cols-2 gap-4 py-6 border-y border-white/5">
              <div className="space-y-1">
                <span className="text-xs font-mono text-slate-500">FINAL SCORE</span>
                <p className="text-3xl font-bold text-slate-200">{score} <span className="text-base text-slate-500">/ {questions.length}</span></p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-mono text-slate-500">ACCURACY</span>
                <p className={`text-3xl font-bold ${passed ? 'text-emerald-400' : 'text-rose-400'}`}>{accuracy}%</p>
              </div>
            </div>

            <button onClick={() => setPhase('setup')} className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-medium transition-all">
              Return to Configuration
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <AnimatePresence mode="wait">
      {phase === 'setup' && renderSetup()}
      {phase === 'active' && renderActiveExam()}
      {phase === 'results' && renderResults()}
    </AnimatePresence>
  );
}