/**
 * @file src/app/dashboard/page.tsx
 * @description Central analytics hub. Fetches global metrics and renders 
 * cognitive performance visualizations to help identify weak areas.
 */

'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Target, Zap, Clock, BrainCircuit } from 'lucide-react';
import MetricCard from '@/components/analytics/MetricCard';
import DeltaChart from '@/components/analytics/DeltaChart';

// Mocked initial state - in production, this pulls from /api/analytics
const DEFAULT_METRICS = {
  totalLearned: 342,
  totalNeedToLearn: 128,
  totalHesitant: 45,
  avgAccuracy: 76,
  deltaTimeline: [
    { sessionLabel: 'Mon', accuracyRate: 65 },
    { sessionLabel: 'Tue', accuracyRate: 68 },
    { sessionLabel: 'Wed', accuracyRate: 74 },
    { sessionLabel: 'Thu', accuracyRate: 72 },
    { sessionLabel: 'Fri', accuracyRate: 81 },
    { sessionLabel: 'Sat', accuracyRate: 76 }
  ]
};

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState(DEFAULT_METRICS);

  useEffect(() => {
    // Simulate API fetch delay for smooth skeleton transition
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  if (loading) {
    return <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-sm animate-pulse">Loading Analytics Matrix...</div>;
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="max-w-6xl mx-auto space-y-8 pb-12"
    >
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-100 tracking-tight">System Analytics</h1>
        <p className="text-sm font-mono text-slate-400">Review your cognitive retention metrics and baseline accuracy.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div variants={itemVariants}>
          <MetricCard title="Concepts Mastered" value={metrics.totalLearned} subtitle="Target: 1,000" icon={Target} variant="emerald" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <MetricCard title="Needs Review" value={metrics.totalNeedToLearn} subtitle="High priority queue" icon={Zap} variant="rose" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <MetricCard title="Hesitant Responses" value={metrics.totalHesitant} subtitle="Correct, but slow" icon={Clock} variant="amber" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <MetricCard title="Overall Accuracy" value={`${metrics.avgAccuracy}%`} subtitle="Last 7 sessions" icon={BrainCircuit} variant="blue" />
        </motion.div>
      </div>

      <motion.div variants={itemVariants} className="pt-4">
        <DeltaChart dataset={metrics.deltaTimeline} height={240} />
      </motion.div>
    </motion.div>
  );
}