/**
 * @file src/hooks/useCognitiveTimer.ts
 * @description Measures the exact response duration for each question and evaluates 
 * hidden weak points by tagging high-latency correct answers as "Hesitant".
 */

'use client';

import { useRef, useCallback } from 'react';

interface CognitiveTimerResult {
  startTimer: () => void;
  stopTimerAndEvaluate: (isCorrect: boolean) => {
    durationMs: number;
    isHesitant: boolean;
  };
}

export function useCognitiveTimer(hesitancyThresholdMs: number = 15000): CognitiveTimerResult {
  const startTimeRef = useRef<number | null>(null);

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now();
  }, []);

  const stopTimerAndEvaluate = useCallback((isCorrect: boolean) => {
    if (startTimeRef.current === null) {
      console.warn('Cognitive timer stopped before it was started. Returning default values.');
      return { durationMs: 0, isHesitant: false };
    }

    const durationMs = Date.now() - startTimeRef.current;
    startTimeRef.current = null; // Reset for the next question

    // A response is flagged as hesitant if the user answered correctly, 
    // but took longer than the configured cognitive threshold.
    const isHesitant = isCorrect && durationMs > hesitancyThresholdMs;

    return {
      durationMs,
      isHesitant,
    };
  }, [hesitancyThresholdMs]);

  return { startTimer, stopTimerAndEvaluate };
}