/**
 * @file src/components/common/Navbar.tsx
 * @description Minimalist, focus-optimized header bar. 
 * Displays systemic parameters and asynchronous local sync operations tracking.
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CloudLightning, CloudOff, User } from 'lucide-react';

interface NavbarProps {
  isOnline: boolean;
  pendingSyncCount: number;
  studentEmail?: string;
}

export default function Navbar({ isOnline, pendingSyncCount, studentEmail = 'Ishika' }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-slate-950/40 backdrop-blur-md px-6 py-3 flex items-center justify-between">
      {/* <div className="flex items-center space-x-3">
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg"
        >
          <ShieldCheck className="w-5 h-5 text-white" />
        </motion.div>
        <div>
          <h1 className="text-sm font-bold tracking-wider text-slate-100 font-mono">IISC ADMIN PREP</h1>
          <p className="text-[10px] text-slate-400 font-mono tracking-tight">Focus Module v2.0</p>
        </div>
      </div> */}

      <div className="flex items-center space-x-6">
        {/* Offline-First Operational State Signifier */}
        {/* <div className="flex items-center space-x-2 border-r border-white/5 pr-4">
          {isOnline ? (
            <div className="flex items-center space-x-1.5 text-xs font-mono text-emerald-400 bg-emerald-950/30 px-2.5 py-1 rounded-full border border-emerald-500/20">
              <CloudLightning className="w-3.5 h-3.5" />
              <span>CLOUD LIVE</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5 text-xs font-mono text-amber-400 bg-amber-950/30 px-2.5 py-1 rounded-full border border-amber-500/20">
              <CloudOff className="w-3.5 h-3.5" />
              <span>OFFLINE CORES</span>
            </div>
          )}
          
          {pendingSyncCount > 0 && (
            <span className="text-[11px] font-mono text-slate-400 animate-pulse">
              ({pendingSyncCount} changes deferred)
            </span>
          )}
        </div> */}

        {/* Minimal Profile Element */}
        {/* <div className="flex items-center space-x-2.5">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium text-slate-200 font-mono">{studentEmail}</p>
          </div>
          <div className="w-7 h-7 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center">
            <User className="w-4 h-4 text-slate-400" />
          </div>
        </div> */}
      </div>
    </header>
  );
}