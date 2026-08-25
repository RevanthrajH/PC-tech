'use client';

import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  ShoppingCart,
  Calendar,
  Percent,
  Download,
  Package
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { AdminService } from '@/services/api';
import { formatCurrency } from '@/lib/utils';
import { exportToCSV } from '@/lib/exportUtils';

export default function AnalyticsPage() {
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [analytics, setAnalytics] = useState<any>(null);
  const [consultationData, setConsultationData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      AdminService.getAnalytics(),
      AdminService.getConsultationAnalytics()
    ])
      .then(([analyticsRes, consultRes]) => {
        if (analyticsRes.data?.analytics) setAnalytics(analyticsRes.data.analytics);
        if (consultRes.data?.analytics) setConsultationData(consultRes.data.analytics);
      })
      .catch((err) => console.error('Failed to load analytics:', err))
      .finally(() => setIsLoading(false));
  }, []);

  const currentData = analytics?.timeSeriesSales || [];

  const handleExport = () => {
    exportToCSV(`PCTech_Analytics_${timeframe}`, currentData);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-white/10">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-cyan-400" /> Advanced Store Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-1">Granular telemetry on revenue, order metrics, and customer repeat purchase rate.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5"
          >
            <Download className="w-4 h-4 text-cyan-400" /> Export Data
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 glass-panel rounded-2xl border border-white/10">
          <span className="text-xs text-slate-400 font-bold block mb-1 uppercase">Conversion Rate</span>
          <span className="text-2xl font-extrabold text-white">N/A</span>
          <span className="text-[10px] text-slate-400 block mt-1">Visitor tracking is not configured</span>
        </div>
        <div className="p-5 glass-panel rounded-2xl border border-white/10">
          <span className="text-xs text-slate-400 font-bold block mb-1 uppercase">Average Order Value (AOV)</span>
          <span className="text-2xl font-extrabold text-cyan-400">
            {formatCurrency(analytics?.metrics?.averageOrderValue ?? 0)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">Calculated from completed orders</span>
        </div>
        <div className="p-5 glass-panel rounded-2xl border border-white/10">
          <span className="text-xs text-slate-400 font-bold block mb-1 uppercase">Repeat Purchase Rate</span>
          <span className="text-2xl font-extrabold text-purple-400">
            {analytics?.metrics?.repeatCustomerRate ?? 0}%
          </span>
          <span className="text-[10px] text-purple-300 block mt-1">Calculated from repeat customer orders</span>
        </div>
        <div className="p-5 glass-panel rounded-2xl border border-white/10">
          <span className="text-xs text-slate-400 font-bold block mb-1 uppercase">Cart Abandonment Rate</span>
          <span className="text-2xl font-extrabold text-amber-400">N/A</span>
          <span className="text-[10px] text-slate-400 block mt-1">Tracking not configured</span>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10">
          <h2 className="text-base font-bold text-white mb-1">Revenue Trajectory</h2>
          <p className="text-xs text-slate-400 mb-4">Financial performance from database records</p>
          {currentData.length === 0 ? (
            <div className="h-72 w-full flex items-center justify-center border border-dashed border-white/10 rounded-2xl">
              <div className="text-center p-6">
                <TrendingUp className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-400">No sales data available yet.</p>
              </div>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={currentData}>
                  <defs>
                    <linearGradient id="anRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      borderColor: 'rgba(6, 182, 212, 0.4)',
                      borderRadius: '14px',
                      color: '#ffffff',
                      fontSize: '14px',
                      fontWeight: 600
                    }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fill="url(#anRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Orders Chart */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10">
          <h2 className="text-base font-bold text-white mb-1">Completed Orders Telemetry</h2>
          <p className="text-xs text-slate-400 mb-4">Actual database order volume</p>
          {currentData.length === 0 ? (
            <div className="h-72 w-full flex items-center justify-center border border-dashed border-white/10 rounded-2xl">
              <div className="text-center p-6">
                <ShoppingCart className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-400">No sales data available yet.</p>
              </div>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      borderColor: 'rgba(6, 182, 212, 0.4)',
                      borderRadius: '14px',
                      color: '#ffffff',
                      fontSize: '14px',
                      fontWeight: 600
                    }}
                  />
                  <Bar dataKey="orders" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================== */}
      {/* PART 22: PC CONSULTATION & HARDWARE TELEMETRY ANALYTICS */}
      {/* ========================================================== */}
      <div className="space-y-6 pt-6 border-t border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                DATABASE-GROUNDED TELEMETRY
              </span>
              <span className="text-xs text-slate-400">Strictly Aggregated from PCRequirement & Consultation Records</span>
            </div>
            <h2 className="text-xl font-extrabold text-white mt-1 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" /> Customer PC Consultation & Hardware Demand Analytics
            </h2>
          </div>
        </div>

        {/* Telemetry Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-5 glass-panel rounded-2xl border border-white/10">
            <span className="text-xs text-slate-400 font-bold block mb-1 uppercase">Total PC Questionnaires</span>
            <span className="text-2xl font-extrabold text-white">{consultationData?.totalRequirementsCount || 0}</span>
            <span className="text-[10px] text-slate-400 block mt-1">Completed requirement forms</span>
          </div>

          <div className="p-5 glass-panel rounded-2xl border border-cyan-500/30 bg-cyan-950/20">
            <span className="text-xs text-cyan-400 font-bold block mb-1 uppercase">Expert Call Requests</span>
            <span className="text-2xl font-extrabold text-cyan-300">{consultationData?.totalConsultationRequests || 0}</span>
            <span className="text-[10px] text-cyan-400/80 block mt-1">Customers requesting consultation</span>
          </div>

          <div className="p-5 glass-panel rounded-2xl border border-purple-500/30 bg-purple-950/20">
            <span className="text-xs text-purple-400 font-bold block mb-1 uppercase">Pre-Order Reservations</span>
            <span className="text-2xl font-extrabold text-purple-300">{consultationData?.totalPreOrders || 0}</span>
            <span className="text-[10px] text-purple-400/80 block mt-1">Turn-key pre-orders placed</span>
          </div>

          <div className="p-5 glass-panel rounded-2xl border border-emerald-500/30 bg-emerald-950/20">
            <span className="text-xs text-emerald-400 font-bold block mb-1 uppercase">Consultation Conversion</span>
            <span className="text-2xl font-extrabold text-emerald-300">{consultationData?.conversionRate || 0}%</span>
            <span className="text-[10px] text-emerald-400/80 block mt-1">{consultationData?.convertedCount || 0} converted to paid orders</span>
          </div>
        </div>

        {/* Breakdown Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* 1. Purpose Demand Distribution */}
          <div className="p-6 glass-panel rounded-3xl border border-white/10">
            <h3 className="text-sm font-bold text-white mb-1">Most Requested PC Purpose</h3>
            <p className="text-xs text-slate-400 mb-4">Distribution across 5 core workload categories</p>
            {(!consultationData?.purposeDistribution || consultationData.purposeDistribution.length === 0) ? (
              <div className="h-60 flex items-center justify-center text-xs text-slate-500 italic">No questionnaire data yet.</div>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={consultationData.purposeDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: '#06b6d4', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                    <Bar dataKey="count" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* 2. Budget Ranges Distribution */}
          <div className="p-6 glass-panel rounded-3xl border border-white/10">
            <h3 className="text-sm font-bold text-white mb-1">Most Requested Budget Ranges</h3>
            <p className="text-xs text-slate-400 mb-4">Target pricing distribution from customer submissions</p>
            {(!consultationData?.budgetDistribution || consultationData.budgetDistribution.length === 0) ? (
              <div className="h-60 flex items-center justify-center text-xs text-slate-500 italic">No questionnaire data yet.</div>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={consultationData.budgetDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="range" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: '#3b82f6', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                    <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

        </div>

        {/* Leaderboards & Hardware Preferences */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Top Requested Games */}
          <div className="p-5 glass-panel rounded-2xl border border-white/10 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">🎮 Top Requested Games</h4>
            {(!consultationData?.topGames || consultationData.topGames.length === 0) ? (
              <p className="text-xs text-slate-500 italic">No game selections recorded.</p>
            ) : (
              <div className="space-y-2">
                {consultationData.topGames.map((g: any, i: number) => (
                  <div key={i} className="flex items-center justify-between text-xs p-2 rounded-xl bg-white/5">
                    <span className="font-semibold text-white">{g.name}</span>
                    <span className="font-mono font-bold text-cyan-300">{g.count} requests</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Requested Software */}
          <div className="p-5 glass-panel rounded-2xl border border-white/10 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-purple-400">⚙️ Top Requested Software</h4>
            {(!consultationData?.topSoftware || consultationData.topSoftware.length === 0) ? (
              <p className="text-xs text-slate-500 italic">No software selections recorded.</p>
            ) : (
              <div className="space-y-2">
                {consultationData.topSoftware.map((s: any, i: number) => (
                  <div key={i} className="flex items-center justify-between text-xs p-2 rounded-xl bg-white/5">
                    <span className="font-semibold text-white">{s.name}</span>
                    <span className="font-mono font-bold text-purple-300">{s.count} requests</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Hardware & Urgency Breakdown */}
          <div className="p-5 glass-panel rounded-2xl border border-white/10 space-y-4">
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 mb-2">⏱️ Purchase Urgency Timeline</h4>
              <div className="space-y-1.5 text-xs">
                {consultationData?.timeframeDistribution?.map((t: any, i: number) => (
                  <div key={i} className="flex items-center justify-between text-[11px] p-1.5 rounded-lg bg-white/5">
                    <span className="text-slate-300">{t.timeframe.replace('_', ' ')}</span>
                    <span className="font-bold text-emerald-300 font-mono">{t.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-400 mb-2">⚡ GPU Brand Preference</h4>
              <div className="flex gap-2 text-xs">
                {consultationData?.gpuPreferences?.map((gp: any, i: number) => (
                  <div key={i} className="flex-1 text-center p-2 rounded-xl bg-white/5">
                    <span className="text-[10px] text-slate-400 block">{gp.brand}</span>
                    <span className="font-bold text-amber-300 font-mono text-sm">{gp.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

