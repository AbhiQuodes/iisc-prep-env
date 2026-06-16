/**
 * @file src/components/analytics/DeltaChart.tsx
 * @description Dependency-free SVG chart tracking accuracy deltas across study loops.
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

interface HistoricalDeltaPoint {
  sessionLabel: string; // e.g., "Session 1", "Session 2"
  accuracyRate: number; // 0 to 100
}

interface DeltaChartProps {
  dataset: HistoricalDeltaPoint[];
  height?: number;
}

export default function DeltaChart({ dataset, height = 180 }: DeltaChartProps) {
  // Safe validation fallback metrics
  const activeData = dataset.length > 0 ? dataset : [
    { sessionLabel: 'Base', accuracyRate: 0 },
    { sessionLabel: 'Current', accuracyRate: 0 }
  ];

  const padding = 40;
  const chartWidth = 600;
  const chartHeight = height;

  // Compute exact coordinates mathematically
  const points = activeData.map((d, idx) => {
    const x = padding + (idx / (activeData.length - 1)) * (chartWidth - padding * 2);
    const y = chartHeight - padding - (d.accuracyRate / 100) * (chartHeight - padding * 2);
    return { x, y, label: d.sessionLabel, value: d.accuracyRate };
  });

  const pathD = points.reduce((acc, p, idx) => {
    return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`;

  return (
    <div className="premium-glass-panel rounded-2xl p-5 space-y-4 w-full max-w-4xl mx-auto">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center space-x-2 text-xs font-mono text-slate-300">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>ACCURACY RETENTION DELTA TIMELINE</span>
        </div>
        <span className="text-[10px] font-mono text-slate-500">Target Efficiency Matrix</span>
      </div>

      <div className="w-full overflow-x-auto pt-2">
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full min-w-[500px] h-auto overflow-visible">
          {/* Subtle horizontal grid lines */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const y = chartHeight - padding - (tick / 100) * (chartHeight - padding * 2);
            return (
              <g key={tick} className="opacity-20">
                <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
                <text x={padding - 10} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">{tick}%</text>
              </g>
            );
          })}

          {/* Area under the line */}
          <motion.path
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            d={areaD}
            fill="url(#chartGradient)"
            className="opacity-10"
          />

          {/* Core trendline path configuration */}
          <motion.path
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            d={pathD}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Interactivity focal points */}
          {points.map((p, idx) => (
            <g key={idx}>
              <circle cx={p.x} cy={p.y} r="4" className="fill-blue-500 stroke-slate-950 stroke-2" />
              <text x={p.x} y={chartHeight - 12} textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                {p.label}
              </text>
              <text x={p.x} y={p.y - 10} textAnchor="middle" className="fill-blue-400 text-[10px] font-mono font-bold">
                {p.value}%
              </text>
            </g>
          ))}

          {/* Defs block definition for clean linear gradient fills */}
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}