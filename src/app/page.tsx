/**
 * @file src/app/page.tsx
 * @description Primary entry point for the application. Features a minimalist landing 
 * experience, quick-start routing, and native PWA installation prompts.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Zap, DownloadCloud, BrainCircuit } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

export default function LandingPage() {
  const { isInstallable, isInstalled, triggerInstall } = usePWAInstall();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center max-w-4xl mx-auto space-y-12">
      
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <motion.div variants={itemVariants} className="flex justify-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_40px_rgba(59,130,246,0.3)]">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-100">
            IISc Admin <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Prep Hub</span>
          </h1>
          <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            A scientifically designed, offline-first learning environment targeting the Computer Applications syllabus for the IISc Administrative Assistant Examination.
          </p>
        </motion.div>

        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link href="/dashboard" className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-xl font-medium transition-all shadow-[0_0_20px_rgba(59,130,246,0.2)] hover:shadow-[0_0_25px_rgba(59,130,246,0.4)]">
            <span>Enter Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          
          {isInstallable && !isInstalled && (
            <button 
              onClick={triggerInstall}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-8 py-3.5 rounded-xl font-medium transition-all"
            >
              <DownloadCloud className="w-4 h-4 text-emerald-400" />
              <span>Install Offline App</span>
            </button>
          )}
        </motion.div>
      </motion.div>

      {/* Feature Micro-Cards */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full pt-12 border-t border-white/5"
      >
        {[
          { icon: Zap, title: 'Adaptive Testing', desc: 'Algorithms isolate your weak points dynamically.' },
          { icon: BrainCircuit, title: 'Cognitive Tracking', desc: 'Measures response hesitation to build confidence.' },
          { icon: DownloadCloud, title: 'Local-First Engine', desc: 'Zero latency. Works completely offline.' },
        ].map((feature, idx) => (
          <motion.div key={idx} variants={itemVariants} className="premium-glass-panel p-6 rounded-2xl text-left">
            <feature.icon className="w-5 h-5 text-blue-400 mb-3" />
            <h3 className="text-sm font-bold text-slate-200 mb-1 font-mono tracking-tight">{feature.title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}