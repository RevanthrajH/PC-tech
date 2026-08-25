'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Layers,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Tag,
  Star,
  CheckCircle2,
  Cpu,
  Package,
  ArrowRight
} from 'lucide-react';
import { AdminService } from '@/services/api';
import { formatCurrency } from '@/lib/utils';
import { PreBuiltPC } from '@/types/admin';

export default function PreBuiltsPage() {
  const [preBuilts, setPreBuilts] = useState<PreBuiltPC[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchPreBuilts = async () => {
    setIsLoading(true);
    try {
      const res = await AdminService.getPreBuilts();
      if (res.data?.preBuilts) {
        setPreBuilts(res.data.preBuilts);
      }
    } catch (err) {
      console.error('Failed to load pre-builts', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPreBuilts();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete official pre-built "${name}"?`)) return;
    try {
      await AdminService.deletePreBuilt(id);
      setPreBuilts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert('Failed to delete pre-built PC.');
    }
  };

  const filteredList = preBuilts.filter(p => {
    const matchesCategory = categoryFilter === 'ALL' || p.category.toUpperCase() === categoryFilter.toUpperCase();
    const matchesSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.purpose.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              CATALOGUE ARCHITECTURE
            </span>
            <span className="text-xs text-slate-400">Verified System Builds</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2 mt-1">
            <Layers className="w-6 h-6 text-cyan-400" /> Official Pre-Built PC Catalog
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage turnkey pre-assembled builds, component configurations, promotional discounts, and warranty specifications.
          </p>
        </div>

        <Link
          href="/pre-builts/new"
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold shadow-glow hover:shadow-glow-cyan transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create New Pre-Built PC
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 glass-panel rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin w-full sm:w-auto">
          {[
            { id: 'ALL', label: 'All Categories' },
            { id: 'GAMING', label: 'Gaming' },
            { id: 'ENGINEERING', label: 'Engineering' },
            { id: 'CREATOR', label: 'Creator' },
            { id: 'DATA_SCIENCE', label: 'AI & Data Science' },
            { id: 'OFFICE', label: 'Office' },
            { id: 'PERFORMANCE', label: 'Performance' },
            { id: 'BUDGET', label: 'Budget' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                categoryFilter === cat.id
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pre-builts by name or spec..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
          />
        </div>
      </div>

      {/* Pre-Built PCs Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-slate-400 glass-panel rounded-3xl border border-white/10">
          Loading pre-built hardware configurations...
        </div>
      ) : filteredList.length === 0 ? (
        <div className="p-12 text-center text-slate-400 glass-panel rounded-3xl border border-white/10">
          No official pre-built PCs found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredList.map((build) => {
            const comp = build.components || {};
            const img = Array.isArray(build.images) && build.images.length > 0 ? build.images[0] : "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&auto=format&fit=crop";

            return (
              <div
                key={build.id}
                className="glass-card rounded-3xl border border-white/10 hover:border-cyan-500/40 transition-all flex flex-col justify-between overflow-hidden group shadow-xl"
              >
                <div>
                  {/* Image & Badges */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                    <img
                      src={img}
                      alt={build.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-90 group-hover:brightness-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-transparent to-transparent" />

                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/80 text-slate-950 font-black text-[10px] uppercase font-mono tracking-wider shadow-md">
                        {build.category}
                      </span>
                      {build.isFeatured && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/90 text-slate-950 font-bold text-[9px] uppercase tracking-wider">
                          FEATURED
                        </span>
                      )}
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        build.status === 'ACTIVE'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : build.status === 'OUT_OF_STOCK'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : 'bg-slate-500/20 text-slate-300 border-slate-500/40'
                      }`}>
                        {build.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                      <span className="font-mono text-cyan-300 font-bold text-xs bg-slate-900/80 px-2.5 py-1 rounded-lg border border-white/10">
                        {build.purpose}
                      </span>
                      <span className="font-mono text-slate-300 text-[11px] bg-slate-900/80 px-2 py-1 rounded-lg">
                        Stock: {build.stock} units
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <h3 className="text-sm font-extrabold text-white group-hover:text-cyan-300 transition-colors">
                      {build.name}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {build.description}
                    </p>

                    {/* Key Specs Pills */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-2 border-t border-white/5">
                      <div className="truncate text-slate-300">
                        <strong className="text-slate-400">CPU:</strong> {comp.CPU?.name || 'In-Stock CPU'}
                      </div>
                      <div className="truncate text-slate-300">
                        <strong className="text-slate-400">GPU:</strong> {comp.GPU?.name || 'In-Stock GPU'}
                      </div>
                      <div className="truncate text-slate-300">
                        <strong className="text-slate-400">RAM:</strong> {comp.RAM?.name || '16GB/32GB RAM'}
                      </div>
                      <div className="truncate text-slate-300">
                        <strong className="text-slate-400">SSD:</strong> {comp.Storage?.name || '1TB NVMe'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Pricing & Actions */}
                <div className="p-5 bg-white/5 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Price</span>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-extrabold text-white font-mono">
                        {formatCurrency(build.discountPrice || build.totalPrice)}
                      </span>
                      {build.discountPrice && (
                        <span className="text-xs text-slate-500 line-through font-mono">
                          {formatCurrency(build.totalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/pre-builts/${build.id}/edit`}
                      className="p-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-white/10 transition-colors"
                      title="Edit Build"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(build.id, build.name)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-white/10 transition-colors"
                      title="Delete Build"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
