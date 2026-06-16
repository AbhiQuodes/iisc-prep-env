/**
 * @file src/app/notebook/page.tsx
 * @description Sequential revision environment mimicking physical hardware. 
 * Ideal for reading through "Need to Learn" flagged items.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import PageFlipper from '@/components/notebook/PageFlipper';
import { useIndexedDB } from '@/hooks/useIndexedDB';
import { Question } from '@/types';

// Mock data representing flagged questions
const REVISION_QUEUE: Question[] = [
  {
    id: 'q_001',
    text: 'What does CPU stand for?',
    options: [],
    correctAnswer: 'Central Processing Unit',
    category: 'Computer Fundamentals',
    tags: []
  },
  {
    id: 'q_004',
    text: 'Which unit in the CPU performs mathematical calculations?',
    options: [],
    correctAnswer: 'Arithmetic Logic Unit (ALU)',
    category: 'Computer Fundamentals',
    tags: []
  }
];

export default function NotebookRevisionPage() {
  const [savedComments, setSavedComments] = useState<Record<string, string>>({});
  const { upsertQuestionState } = useIndexedDB();

  // In a real flow, you would pull notes from IndexedDB on mount
  useEffect(() => {
    // Mock local note hydration
    setSavedComments({
      'q_001': 'Always remember this is the "brain".'
    });
  }, []);

  const handleSaveComment = async (questionId: string, comment: string) => {
    setSavedComments(prev => ({ ...prev, [questionId]: comment }));
    // Persist asynchronously
    await upsertQuestionState(questionId, { personalComments: comment });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full h-full flex flex-col max-w-6xl mx-auto"
    >
      <div className="flex items-center space-x-3 mb-6 premium-glass-panel p-4 rounded-2xl w-max">
        <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
          <BookOpen className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Revision Folio</h2>
          <p className="text-xs font-mono text-slate-400">Spatial memory anchoring active.</p>
        </div>
      </div>

      <div className="flex-1 w-full flex items-center justify-center">
        <PageFlipper
          questions={REVISION_QUEUE}
          savedComments={savedComments}
          onSaveComment={handleSaveComment}
        />
      </div>
    </motion.div>
  );
}