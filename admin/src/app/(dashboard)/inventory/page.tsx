'use client';

import React, { useEffect, useState } from 'react';
import {
  Boxes,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Warehouse,
  TrendingUp,
  RefreshCw,
  Edit,
  ArrowUpRight
} from 'lucide-react';
import { AdminService } from '@/services/api';
import { formatCurrency } from '@/lib/utils';
import { Product, RestockSuggestion } from '@/types/admin';

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [restockSuggestions, setRestockSuggestions] = useState<RestockSuggestion[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [newStockValue, setNewStockValue] = useState('');

  const fetchInventory = () => {
    setIsLoading(true);
    AdminService.getInventory()
      .then((res) => {
        if (res.data.status === 'SUCCESS') {
          setProducts(res.data.products || []);
          setRestockSuggestions(res.data.restockSuggestions || []);
          setSummary(res.data.summary || {});
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleUpdateStock = async () => {
    if (!selectedProduct) return;
    try {
      await AdminService.updateStock(selectedProduct.id, Number(newStockValue));
      setSelectedProduct(null);
      fetchInventory();
    } catch (err) {
      alert('Failed to update stock');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-white/10">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Boxes className="w-6 h-6 text-cyan-400" /> Inventory & Warehouse Tracking
          </h1>
          <p className="text-xs text-slate-400 mt-1">Real-time stock levels, low-stock warnings, warehouse capacity, and restock engine.</p>
        </div>

        <button
          onClick={fetchInventory}
          className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} /> Sync Stock Levels
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-white">
        <div className="p-5 glass-panel rounded-2xl border border-white/10">
          <span className="text-xs text-slate-400 uppercase font-bold block mb-1">Total Active SKUs</span>
          <span className="text-2xl font-extrabold">{summary.totalItems || products.length}</span>
        </div>
        <div className="p-5 glass-panel rounded-2xl border border-emerald-500/30">
          <span className="text-xs text-emerald-400 uppercase font-bold block mb-1">Healthy Stock</span>
          <span className="text-2xl font-extrabold text-emerald-400">{summary.healthyStockCount || 0}</span>
        </div>
        <div className="p-5 glass-panel rounded-2xl border border-amber-500/30">
          <span className="text-xs text-amber-400 uppercase font-bold block mb-1">Low Stock (≤ 10)</span>
          <span className="text-2xl font-extrabold text-amber-400">{summary.lowStockCount || 0}</span>
        </div>
        <div className="p-5 glass-panel rounded-2xl border border-rose-500/30">
          <span className="text-xs text-rose-400 uppercase font-bold block mb-1">Out of Stock</span>
          <span className="text-2xl font-extrabold text-rose-400">{summary.outOfStockCount || 0}</span>
        </div>
      </div>

      {/* Warehouse Status & Restock Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-6 glass-panel rounded-3xl border border-white/10">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-3">
            <Warehouse className="w-5 h-5 text-cyan-400" /> Central Inventory Repository
          </h2>
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
              <span className="text-slate-400">Total Stock Units:</span>
              <p className="font-bold text-white mt-0.5">{summary.totalStockUnits ?? 0} Units</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
              <span className="text-slate-400">Total Inventory Valuation:</span>
              <p className="font-extrabold text-cyan-400 mt-0.5">{formatCurrency(summary.totalStockValuation ?? 0)}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
              <span className="text-slate-400">Active SKUs Tracked:</span>
              <p className="font-bold text-white mt-0.5">{summary.totalItems ?? products.length} Products</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 p-6 glass-panel-glow rounded-3xl border border-cyan-500/30">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-3">
            <TrendingUp className="w-5 h-5 text-cyan-400" /> AI Restock Engine Suggestions
          </h2>
          <div className="space-y-2.5">
            {restockSuggestions.length === 0 ? (
              <p className="text-xs text-slate-400">No restock recommendations at present.</p>
            ) : (
              restockSuggestions.map((sug) => (
                <div key={sug.productId} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-white">{sug.name}</p>
                    <p className="text-[10px] text-slate-400">
                      Current Stock: <span className="text-rose-400 font-bold">{sug.currentStock}</span> | Suggested Order: <span className="text-cyan-400 font-bold">+{sug.recommendedRestock} units</span>
                    </p>
                  </div>
                  <span className="font-extrabold text-white text-xs px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/30">
                    Est: {formatCurrency(sug.estimatedCost)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden">
        <div className="p-4 border-b border-white/10 font-bold text-white text-sm">
          All SKU Inventory Levels
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-white/5 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Hardware Component</th>
                <th className="p-4">Category</th>
                <th className="p-4">Unit Price</th>
                <th className="p-4">In Stock Units</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Adjust Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-white/5">
                  <td className="p-4 font-bold text-white">{p.name}</td>
                  <td className="p-4 font-semibold text-cyan-400">{p.category}</td>
                  <td className="p-4 font-extrabold text-white">{formatCurrency(p.price)}</td>
                  <td className="p-4 font-extrabold text-lg text-white">{p.stock}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${
                        p.stock === 0
                          ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                          : p.stock <= 10
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      }`}
                    >
                      {p.stock === 0 ? 'OUT OF STOCK' : p.stock <= 10 ? 'LOW STOCK' : 'IN STOCK'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => {
                        setSelectedProduct(p);
                        setNewStockValue(String(p.stock));
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-400 font-bold border border-white/10"
                    >
                      Edit Quantity
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Stock Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 glass-panel-glow rounded-3xl border border-cyan-500/30 text-white space-y-4">
            <h2 className="text-base font-bold text-white">Adjust Stock Level</h2>
            <p className="text-xs text-slate-400">{selectedProduct.name}</p>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">New Stock Quantity</label>
              <input
                type="number"
                value={newStockValue}
                onChange={(e) => setNewStockValue(e.target.value)}
                className="w-full px-4 py-3 rounded-xl glass-input text-sm text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedProduct(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStock}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow"
              >
                Confirm Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
