'use client';

import React, { useState, useEffect } from 'react';
import {
  Bot,
  Sparkles,
  Send,
  User,
  RefreshCw,
  TrendingUp,
  DollarSign,
  Package,
  AlertTriangle,
  Boxes,
  Users,
  Gift,
  Star,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Lightbulb,
  Cpu
} from 'lucide-react';
import { AdminService } from '@/services/api';
import { formatCurrency } from '@/lib/utils';

const promptSuggestions = [
  "How is my store performing?",
  "What are my best-selling products?",
  "Which products are not selling?",
  "Which products have high stock?",
  "Which products should I promote?",
  "What are my most popular categories?",
  "What products are customers buying together?",
  "What are customers complaining about?",
  "Show me products with zero sales.",
  "Give me a summary of my store."
];

interface ChatMessage {
  id: string;
  sender: 'USER' | 'AI';
  text: string;
  timestamp: string;
}

export default function AIAdvisorPage() {
  const [activeTab, setActiveTab] = useState<'chat' | 'overview' | 'bestsellers' | 'slowmovers' | 'inventory' | 'sales' | 'customers' | 'bundles' | 'reviews'>('chat');
  const [insights, setInsights] = useState<any>(null);
  const [isLoadingInsights, setIsLoadingInsights] = useState(true);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'AI',
      text: '🤖 Greetings Admin! I am your AI Executive Business Advisor, grounded directly in your active PostgreSQL database records. Ask me anything regarding store performance, best-selling hardware, slow-moving stock, inventory restock priorities, customer purchasing patterns, or review sentiment.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const fetchInsights = () => {
    setIsLoadingInsights(true);
    AdminService.getAIInsights()
      .then((res) => {
        if (res.data?.insights) {
          setInsights(res.data.insights);
        }
      })
      .catch((err) => console.error('Failed to load AI business insights:', err))
      .finally(() => setIsLoadingInsights(false));
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const handleSendMessage = async (queryText?: string) => {
    const query = queryText || inputMessage;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'USER',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInputMessage('');
    setIsChatLoading(true);

    try {
      const response = await AdminService.chatAIAdvisor(query);
      const aiReply = response.data?.reply || 'Database analysis complete.';

      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: 'AI',
        text: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'AI',
          text: '⚠️ Unable to complete database analysis at this moment. Please verify backend connection.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const summary = insights?.executiveSummary;
  const bestSellers = insights?.bestSellers;
  const slowMoving = insights?.slowMoving;
  const inventory = insights?.inventory;
  const sales = insights?.sales;
  const customer = insights?.customer;
  const bundles = insights?.bundles;
  const reviews = insights?.reviews;

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel-glow rounded-3xl border border-cyan-500/30">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-indigo-600 text-white shadow-glow">
            <Bot className="w-7 h-7 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-white tracking-tight">
                AI Executive Business Advisor
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-extrabold text-[10px] border border-cyan-500/40 uppercase">
                Database Grounded
              </span>
            </div>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              Strategic intelligence generated from your live PostgreSQL products, orders, inventory, and reviews.
            </p>
          </div>
        </div>

        <button
          onClick={fetchInsights}
          disabled={isLoadingInsights}
          className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isLoadingInsights ? 'animate-spin' : ''}`} />
          <span>Refresh Database Analytics</span>
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'chat', label: 'Executive Chat', icon: Bot },
          { id: 'overview', label: 'Store Overview', icon: Sparkles },
          { id: 'bestsellers', label: 'Best Sellers', icon: TrendingUp },
          { id: 'slowmovers', label: 'Slow/No-Sale', icon: Clock },
          { id: 'inventory', label: 'Inventory Advice', icon: Boxes },
          { id: 'sales', label: 'Sales Insights', icon: DollarSign },
          { id: 'customers', label: 'Customer Behavior', icon: Users },
          { id: 'bundles', label: 'Product Bundles', icon: Gift },
          { id: 'reviews', label: 'Review Insights', icon: Star }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: EXECUTIVE AI CHAT */}
      {activeTab === 'chat' && (
        <div className="h-[620px] flex flex-col glass-panel rounded-3xl border border-slate-700/60 p-6 shadow-2xl">
          {/* Quick Prompts */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-2 border-b border-slate-700/60 scrollbar-none">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 shrink-0">Ask Advisor:</span>
            {promptSuggestions.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700/70 hover:border-cyan-400/60 text-xs text-slate-200 hover:text-white font-medium whitespace-nowrap transition-all shrink-0"
              >
                💡 {prompt}
              </button>
            ))}
          </div>

          {/* Chat Stream */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${msg.sender === 'USER' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                    msg.sender === 'USER'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gradient-to-tr from-cyan-500 to-blue-600 text-slate-950 font-extrabold shadow-glow'
                  }`}
                >
                  {msg.sender === 'USER' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-slate-950" />}
                </div>

                <div
                  className={`max-w-2xl p-4 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'USER'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white border border-blue-400/40 shadow-lg'
                      : 'bg-slate-900/95 text-white border border-cyan-500/35 hover:border-cyan-400/60 transition-all duration-200 shadow-lg'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5 text-[11px] font-semibold">
                    <span className={msg.sender === 'USER' ? 'text-blue-100' : 'text-cyan-300'}>
                      {msg.sender === 'USER' ? '👤 Executive Owner' : '🤖 AI Executive Advisor'}
                    </span>
                    <span className={msg.sender === 'USER' ? 'text-blue-200/80 font-normal' : 'text-slate-400 font-normal'}>
                      {msg.timestamp}
                    </span>
                  </div>
                  <div className="whitespace-pre-wrap font-sans text-xs text-white font-medium leading-relaxed tracking-normal">
                    {msg.text}
                  </div>
                </div>
              </div>
            ))}

            {isChatLoading && (
              <div className="flex items-center gap-2.5 text-xs text-cyan-300 font-semibold p-3.5 rounded-2xl bg-slate-900/95 border border-cyan-500/40 shadow-lg w-fit animate-pulse">
                <Sparkles className="w-4 h-4 animate-spin text-cyan-400" /> AI Executive Advisor is analyzing database records...
              </div>
            )}
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="mt-4 flex items-center gap-3 pt-3 border-t border-slate-700/60"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask your business advisor (e.g. Which products are not selling?)..."
              className="flex-1 px-4 py-3 text-xs font-medium rounded-xl glass-input text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-all duration-200"
            />
            <button
              type="submit"
              disabled={isChatLoading || !inputMessage.trim()}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold shadow-glow hover:shadow-glow-cyan flex items-center gap-1.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" /> Ask Advisor
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: STORE OVERVIEW & EXECUTIVE SUMMARY */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Executive Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 glass-panel rounded-2xl border border-white/10 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Recorded Revenue</span>
              <p className="text-2xl font-black text-white font-mono">{summary?.storePerformance?.formattedRevenue || 'Insufficient data'}</p>
              <span className="text-[10px] text-cyan-400 font-semibold">{summary?.storePerformance?.completedOrdersCount ?? 0} Completed Orders</span>
            </div>

            <div className="p-5 glass-panel rounded-2xl border border-white/10 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Best Selling SKU</span>
              <p className="text-sm font-extrabold text-cyan-300 truncate">{summary?.bestSellingProduct || 'Insufficient data available.'}</p>
              <span className="text-[10px] text-slate-400">Based on completed OrderItems</span>
            </div>

            <div className="p-5 glass-panel rounded-2xl border border-white/10 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Top Grossing Category</span>
              <p className="text-xl font-black text-purple-400">{summary?.bestCategory || 'Insufficient data'}</p>
              <span className="text-[10px] text-slate-400">Highest sales share</span>
            </div>

            <div className="p-5 glass-panel rounded-2xl border border-white/10 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Inventory Stock Health</span>
              <p className="text-xl font-black text-amber-400 font-mono">
                {summary?.lowStockProductsCount ?? 0} Low / {summary?.outOfStockProductsCount ?? 0} Out
              </p>
              <span className="text-[10px] text-rose-400 font-semibold">Action required on shortages</span>
            </div>
          </div>

          {/* AI Strategic Recommendations */}
          <div className="p-6 glass-panel-glow rounded-3xl border border-cyan-500/30 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-400" /> Grounded Strategic Recommendations
            </h2>
            <div className="space-y-3">
              {summary?.recommendations?.map((rec: string, i: number) => (
                <div key={i} className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-700/60 flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-xs text-slate-200 font-medium leading-relaxed">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BEST SELLERS */}
      {activeTab === 'bestsellers' && (
        <div className="space-y-6">
          <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" /> Best-Selling Hardware Units
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
                <span className="text-xs font-bold text-slate-400 uppercase">Top Selling GPU</span>
                <p className="text-sm font-black text-cyan-300 mt-1">{bestSellers?.topGpu || 'Insufficient data available.'}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
                <span className="text-xs font-bold text-slate-400 uppercase">Top Selling CPU</span>
                <p className="text-sm font-black text-cyan-300 mt-1">{bestSellers?.topCpu || 'Insufficient data available.'}</p>
              </div>
            </div>

            {bestSellers?.topProducts?.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-white/10 rounded-2xl">
                <Package className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-semibold">Insufficient data available. No completed orders recorded in database.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-white/5 text-slate-400 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Rank</th>
                      <th className="p-3">Product Name</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Units Sold</th>
                      <th className="p-3">Total Revenue</th>
                      <th className="p-3">Remaining Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {bestSellers?.topProducts?.map((prod: any, idx: number) => (
                      <tr key={prod.id} className="hover:bg-white/5">
                        <td className="p-3 font-mono font-bold text-cyan-400">#{idx + 1}</td>
                        <td className="p-3 font-semibold text-white">{prod.name}</td>
                        <td className="p-3 text-cyan-300 font-mono">{prod.category}</td>
                        <td className="p-3 font-bold text-white">{prod.unitsSold} units</td>
                        <td className="p-3 font-bold text-emerald-400">{formatCurrency(prod.revenue)}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${prod.stock <= 10 ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-300'}`}>
                            {prod.stock} in stock
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SLOW / NO-SALE PRODUCTS */}
      {activeTab === 'slowmovers' && (
        <div className="space-y-6">
          <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" /> Products With Low / Zero Sales Velocity
              </h2>
              <p className="text-xs text-slate-400 mt-1">Identified from PostgreSQL inventory vs completed order records with strategic promotion advice.</p>
            </div>

            {slowMoving?.zeroSales?.length === 0 && slowMoving?.highStockLowSales?.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-white/10 rounded-2xl">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-semibold">All products in the catalog have active sales history.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {slowMoving?.zeroSales?.map((prod: any) => (
                  <div key={prod.id} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        Zero Sales Recorded
                      </span>
                      <span className="text-xs font-mono font-bold text-white">{formatCurrency(prod.price)}</span>
                    </div>
                    <h3 className="text-xs font-extrabold text-white">{prod.name}</h3>
                    <p className="text-[11px] text-slate-400">{prod.brand} • {prod.category} • {prod.stock} units currently in stock</p>
                    <div className="p-2.5 rounded-xl bg-white/5 text-[11px] text-cyan-200 font-medium">
                      💡 <strong>AI Advice</strong>: {prod.advice}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: INVENTORY INSIGHTS */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Boxes className="w-5 h-5 text-cyan-400" /> Stock Level Intelligence
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30">
                <span className="text-[10px] font-bold uppercase text-rose-400">Out of Stock</span>
                <p className="text-2xl font-black text-rose-300">{inventory?.outOfStockCount ?? 0} SKUs</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30">
                <span className="text-[10px] font-bold uppercase text-amber-400">Low Stock (≤ 10 Units)</span>
                <p className="text-2xl font-black text-amber-300">{inventory?.lowStockCount ?? 0} SKUs</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                <span className="text-[10px] font-bold uppercase text-emerald-400">Healthy / High Stock</span>
                <p className="text-2xl font-black text-emerald-300">{(inventory?.healthyStockCount ?? 0) + (inventory?.highStockCount ?? 0)} SKUs</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-extrabold uppercase text-slate-300">Restock Priority Actions</h3>
              {inventory?.restockRecommendations?.length === 0 ? (
                <p className="text-xs text-slate-400">All inventory levels are currently healthy.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {inventory?.restockRecommendations?.map((r: any) => (
                    <div key={r.id} className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-700/60 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white truncate">{r.name}</p>
                        <p className="text-[10px] text-slate-400">Current: {r.currentStock} units • {r.category}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold shrink-0">
                        Order +{r.targetRestockQuantity}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: SALES INSIGHTS */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-400" /> Sales & Order Performance
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Today's Sales</span>
                <p className="text-xl font-black text-white">{sales?.formattedTodayRevenue || '₹0'}</p>
                <span className="text-[10px] text-cyan-400">{sales?.todayOrdersCount ?? 0} Orders Today</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
                <span className="text-[10px] font-bold text-slate-400 uppercase">This Month's Sales</span>
                <p className="text-xl font-black text-white">{sales?.formattedMonthRevenue || '₹0'}</p>
                <span className="text-[10px] text-cyan-400">{sales?.monthOrdersCount ?? 0} Orders This Month</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Top Brand</span>
                <p className="text-xl font-black text-purple-400">{sales?.topBrandName || 'Insufficient data'}</p>
                <span className="text-[10px] text-slate-400">{sales?.topBrandRevenue || ''}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: CUSTOMER BEHAVIOR */}
      {activeTab === 'customers' && (
        <div className="space-y-6">
          <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-400" /> Customer Purchasing & Build Preferences
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Repeat Customer Rate</span>
                <p className="text-2xl font-black text-purple-400">{customer?.repeatCustomerRatePercent ?? 0}%</p>
                <span className="text-[10px] text-slate-400">{customer?.returningCustomers ?? 0} repeat buyers in database</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Saved PC Configurations</span>
                <p className="text-2xl font-black text-cyan-300">{customer?.savedBuildsCount ?? 0}</p>
                <span className="text-[10px] text-slate-400">Created by users in custom builder</span>
              </div>
            </div>

            {customer?.popularPurposes?.length > 0 && (
              <div className="pt-2">
                <h3 className="text-xs font-extrabold uppercase text-slate-300 mb-2">Most Requested Build Purposes</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {customer.popularPurposes.map((p: any) => (
                    <div key={p.purpose} className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs">
                      <span className="font-bold text-white">{p.purpose}</span>
                      <p className="text-[10px] text-cyan-400 font-mono mt-0.5">{p.count} saved builds</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 8: PRODUCT BUNDLE OPPORTUNITIES */}
      {activeTab === 'bundles' && (
        <div className="space-y-6">
          <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Gift className="w-5 h-5 text-cyan-400" /> Frequently Bought Together Opportunities
            </h2>
            <p className="text-xs text-slate-400">Calculated from completed multi-item database orders.</p>

            {bundles?.bundles?.length === 0 || !bundles?.bundles ? (
              <div className="p-8 text-center border border-dashed border-white/10 rounded-2xl">
                <Gift className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-semibold">{bundles?.message || 'Insufficient data available.'}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {bundles.bundles.map((b: any, idx: number) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-cyan-300">📦 Combination: {b.combination}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                        Bought together {b.frequency} times
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-medium">💡 {b.recommendation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 9: REVIEW INSIGHTS */}
      {activeTab === 'reviews' && (
        <div className="space-y-6">
          <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400" /> Customer Review Summaries & Sentiment
            </h2>

            {reviews?.totalReviews === 0 ? (
              <div className="p-8 text-center border border-dashed border-white/10 rounded-2xl">
                <Star className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-semibold">{reviews?.message || 'Insufficient data available. No reviews stored in database.'}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 font-bold uppercase">Store Average Rating</span>
                    <p className="text-2xl font-black text-amber-400">{reviews?.averageRating} / 5.0</p>
                  </div>
                  <span className="text-xs text-slate-400">{reviews?.totalReviews} Total Verified Reviews</span>
                </div>

                {reviews?.positiveHighlights?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-extrabold uppercase text-emerald-400">Positive Feedback Themes</h3>
                    <div className="space-y-2">
                      {reviews.positiveHighlights.map((h: any, idx: number) => (
                        <div key={idx} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-slate-200">
                          <span className="font-bold text-white">{h.productName}</span>: "{h.comment}" ({h.rating}★)
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {reviews?.complaintHighlights?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-extrabold uppercase text-rose-400">Customer Pain Points / Complaints</h3>
                    <div className="space-y-2">
                      {reviews.complaintHighlights.map((h: any, idx: number) => (
                        <div key={idx} className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-slate-200">
                          <span className="font-bold text-white">{h.productName}</span>: "{h.comment}" ({h.rating}★)
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
