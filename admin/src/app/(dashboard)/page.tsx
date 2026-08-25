'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Clock,
  AlertTriangle,
  Users,
  Eye,
  Package,
  Sparkles,
  ArrowUpRight,
  Plus,
  FileText,
  Bot,
  RefreshCw,
  CheckCircle,
  XCircle,
  Tag
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { AdminService } from '@/services/api';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';
import { DashboardStats, Order, Product, AISuggestion } from '@/types/admin';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStock, setLowStock] = useState<Product[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<{ category: string; revenue: number }[]>([]);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const fetchDashboardData = () => {
    setIsLoading(true);
    AdminService.getDashboardStats()
      .then((res) => {
        if (res.data.status === 'SUCCESS') {
          setStats(res.data.stats);
          setRecentOrders(res.data.recentOrders || []);
          setLowStock(res.data.lowStockProducts || []);
          setCategoryCounts(res.data.categoryCounts || []);
          setAiSuggestions(res.data.aiSuggestions || []);
        }
        setLastRefreshed(new Date());
      })
      .catch((err) => console.error('Failed to load dashboard data:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalCatRevenue = categoryCounts.reduce((acc, c) => acc + (c.revenue || 0), 0);
  const categoryChartData = categoryCounts.map((c, i) => {
    const colors = ['#3b82f6', '#06b6d4', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'];
    return {
      name: c.category,
      value: totalCatRevenue > 0 ? Math.round((c.revenue / totalCatRevenue) * 100) : 0,
      color: colors[i % colors.length]
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel-glow rounded-3xl border border-cyan-500/30">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 font-bold text-[10px] uppercase tracking-wider border border-cyan-500/40">
              Live Control Center
            </span>
            <span className="text-xs text-slate-400">
              Refreshed: {lastRefreshed.toLocaleTimeString()}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Welcome back, System Admin ⚡
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time store telemetry, revenue metrics, AI executive advisory, and order processing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh Telemetry
          </button>
          <Link
            href="/products/new"
            className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-bold shadow-glow hover:shadow-glow-cyan flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Product
          </Link>
          <Link
            href="/ai-advisor"
            className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold shadow-glow flex items-center gap-1.5 transition-all"
          >
            <Bot className="w-4 h-4" /> Ask AI Advisor
          </Link>
        </div>
      </div>

      {/* Grid of Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Today's Revenue"
          value={formatCurrency(stats?.todayRevenue ?? 0)}
          subtitle={stats?.todayOrdersCount ? `${stats.todayOrdersCount} order(s) today` : 'No orders today'}
          icon={DollarSign}
          gradient="from-emerald-600 to-teal-500"
          glow={true}
        />
        <MetricCard
          title="Monthly Revenue"
          value={formatCurrency(stats?.monthlyRevenue ?? 0)}
          subtitle={stats?.monthlyRevenue ? 'Current month completed revenue' : 'No orders this month'}
          icon={TrendingUp}
          gradient="from-blue-600 to-cyan-500"
        />
        <MetricCard
          title="Net Profit"
          value="N/A"
          isPositive={false}
          subtitle="Profit data unavailable - Add cost info"
          icon={DollarSign}
          gradient="from-purple-600 to-indigo-500"
        />
        <MetricCard
          title="Pending Orders"
          value={stats?.pendingOrdersCount ?? 0}
          subtitle={stats?.pendingOrdersCount ? 'Requires fulfillment review' : 'No pending orders'}
          icon={Clock}
          gradient="from-amber-600 to-yellow-500"
        />
      </div>

      {/* Second Row Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Visitors"
          value="N/A"
          isPositive={false}
          subtitle="Visitor tracking is not configured"
          icon={Eye}
          gradient="from-blue-500 to-indigo-600"
        />
        <MetricCard
          title="Returning Customers"
          value={stats?.returningCustomers ?? 0}
          subtitle={stats?.returningCustomers ? 'Repeat purchase customers' : 'No repeat customers yet'}
          icon={Users}
          gradient="from-cyan-500 to-blue-600"
        />
        <MetricCard
          title="Low Stock Warnings"
          value={lowStock.length}
          isPositive={lowStock.length === 0}
          subtitle={lowStock.length > 0 ? 'Stock level ≤ 10 units' : 'All products have sufficient stock'}
          icon={AlertTriangle}
          gradient="from-rose-600 to-pink-500"
        />
        <MetricCard
          title="Cancelled Orders"
          value={stats?.cancelledOrdersCount ?? 0}
          isPositive={true}
          subtitle={stats?.cancelledOrdersCount ? 'Cancelled orders count' : 'No cancelled orders'}
          icon={XCircle}
          gradient="from-slate-600 to-slate-700"
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue & Profit Area Chart */}
        <div className="lg:col-span-2 p-6 glass-panel rounded-3xl border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Revenue Trajectory
              </h2>
              <p className="text-xs text-slate-400">Real-time order telemetry from PostgreSQL</p>
            </div>
          </div>

          <div className="h-72 w-full flex items-center justify-center border border-dashed border-white/10 rounded-2xl">
            <div className="text-center p-6">
              <TrendingUp className="w-8 h-8 text-slate-500 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-400">No sales data available yet.</p>
            </div>
          </div>
        </div>

        {/* Top Categories Pie Chart */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-white mb-1">Top Selling Categories</h2>
            <p className="text-xs text-slate-400 mb-4">Share of completed sales</p>
          </div>

          {categoryChartData.length === 0 || totalCatRevenue === 0 ? (
            <div className="h-52 w-full flex items-center justify-center border border-dashed border-white/10 rounded-2xl my-auto">
              <div className="text-center p-4">
                <Package className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-400">No sales data available yet.</p>
              </div>
            </div>
          ) : (
            <>
              <div className="h-52 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryChartData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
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
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-white/10">
                {categoryChartData.map((cat) => (
                  <div key={cat.name} className="flex items-center gap-2 text-xs text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="truncate">{cat.name}:</span>
                    <span className="font-bold text-white ml-auto">{cat.value}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* AI Suggestions & Low Stock Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Business Recommendations */}
        <div className="lg:col-span-2 p-6 glass-panel-glow rounded-3xl border border-cyan-500/40 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-sm">
                <Sparkles className="w-5 h-5 animate-pulse text-cyan-300" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white tracking-wide">AI Executive Business Insights</h2>
                <p className="text-xs text-slate-300 font-medium">Automated intelligence recommendations</p>
              </div>
            </div>
            <Link
              href="/ai-advisor"
              className="text-xs text-cyan-300 font-bold hover:text-white flex items-center gap-1 transition-colors group"
            >
              Open AI Chat <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>

          <div className="space-y-3">
            {aiSuggestions.map((sug) => (
              <div
                key={sug.id}
                className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/60 hover:border-cyan-400/60 hover:bg-slate-800/90 transition-all duration-200 shadow-md flex items-start gap-3.5 group"
              >
                <span
                  className={`px-2.5 py-1 text-[10px] font-extrabold rounded-md shrink-0 mt-0.5 uppercase tracking-wider ${
                    sug.priority === 'HIGH'
                      ? 'bg-rose-500/25 text-rose-300 border border-rose-500/50 shadow-sm'
                      : 'bg-amber-500/25 text-amber-300 border border-amber-500/50 shadow-sm'
                  }`}
                >
                  {sug.priority}
                </span>
                <p className="text-xs text-white font-medium leading-relaxed tracking-normal group-hover:text-cyan-50 transition-colors">
                  {sug.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alerts Widget */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" /> Low Stock Alerts
            </h2>
            <Link href="/inventory" className="text-xs text-cyan-400 hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {lowStock.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">All inventory levels are healthy.</p>
            ) : (
              lowStock.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5">
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-white truncate">{item.name}</p>
                    <p className="text-[10px] text-slate-400">{item.brand} • {item.category}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold shrink-0">
                    {item.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="p-6 glass-panel rounded-3xl border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-white">Recent Orders</h2>
            <p className="text-xs text-slate-400">Live order fulfillment stream</p>
          </div>
          <Link href="/orders" className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1">
            View All Orders <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-white/5 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-white/10">
              <tr>
                <th className="p-3">Order ID</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Total Amount</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Status</th>
                <th className="p-3">Date</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-slate-500">
                    No recent orders found.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-mono font-bold text-cyan-400">#{order.id.slice(0, 8).toUpperCase()}</td>
                    <td className="p-3">
                      <div className="font-semibold text-white">{order.user?.name || 'Customer'}</div>
                      <div className="text-[10px] text-slate-400">{order.user?.email}</div>
                    </td>
                    <td className="p-3 font-bold text-white">{formatCurrency(order.totalAmount)}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-slate-200">
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">{formatDate(order.createdAt)}</td>
                    <td className="p-3 text-right">
                      <Link href="/orders" className="text-xs text-cyan-400 font-bold hover:underline">
                        Details
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
