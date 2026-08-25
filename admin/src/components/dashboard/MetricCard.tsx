'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  subtitle?: string;
  icon: LucideIcon;
  gradient?: string;
  iconColor?: string;
  glow?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  subtitle,
  icon: Icon,
  gradient = 'from-blue-600 to-cyan-500',
  iconColor = 'text-cyan-400',
  glow = false
}) => {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'relative overflow-hidden p-5 rounded-2xl glass-panel border border-white/10 transition-all duration-300',
        glow && 'border-cyan-500/30 shadow-glow'
      )}
    >
      {/* Background ambient lighting */}
      <div className="absolute -right-8 -bottom-8 w-24 h-24 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">{title}</span>
        <div className={cn('p-2.5 rounded-xl bg-gradient-to-tr shadow-md text-white', gradient)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-2xl font-extrabold tracking-tight text-white">{value}</h3>
        {change && (
          <span
            className={cn(
              'flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border',
              isPositive
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
            )}
          >
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {change}
          </span>
        )}
      </div>

      {subtitle && <p className="text-[11px] font-medium text-slate-400 mt-2">{subtitle}</p>}
    </motion.div>
  );
};
