/**
 * @file src/components/analytics/MetricCard.tsx
 * @description Metric representation module featuring focus-optimizing micro-counters.
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'blue' | 'emerald' | 'rose' | 'amber';
}

export default function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'blue'
}: MetricCardProps) {
  
  const colorMaps = {
    blue: 'text-blue-400 bg-blue-500/5 border-blue-500/10 glow-blue',
    emerald: 'text-emerald-400 bg-emerald-500/5 border-emerald-500/10 glow-emerald',
    rose: 'text-rose-400 bg-rose-500/5 border-rose-500/10 glow-rose',
    amber: 'text-amber-400 bg-amber-500/5 border-amber-500/10 glow-amber'
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="premium-glass-panel rounded-xl p-5 flex items-start justify-between"
    >
      <div className="space-y-2">
        <span className="text-xs font-mono text-slate-400 tracking-wider uppercase block">
          {title}
        </span>
        <div className="flex items-baseline space-x-2">
          <h4 className="text-2xl md:text-3xl font-bold font-mono tracking-tight text-slate-100">
            {value}
          </h4>
        </div>
        {subtitle && (
          <p className="text-[11px] font-mono text-slate-500 leading-tight">
            {subtitle}
          </p>
        )}
      </div>

      <div className={`p-2.5 rounded-xl border ${colorMaps[variant]}`}>
        <Icon className="w-5 h-5" />
      </div>
    </motion.div>
  );
}