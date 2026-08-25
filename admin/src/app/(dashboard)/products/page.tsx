'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Package,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Tag,
  Star,
  FileSpreadsheet
} from 'lucide-react';
import { AdminService } from '@/services/api';
import { exportToCSV, exportToExcel, parseCSVFile } from '@/lib/exportUtils';
import { formatCurrency, getStatusColor } from '@/lib/utils';
import { Product } from '@/types/admin';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const fetchProducts = () => {
    setIsLoading(true);
    AdminService.getProducts({ search, category: categoryFilter })
      .then((res) => {
        if (res.data.products) setProducts(res.data.products);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, [categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await AdminService.deleteProduct(id);
      setProducts(products.filter((p) => p.id !== id));
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const handleExportCSV = () => {
    const formatted = products.map((p) => ({
      ID: p.id,
      Name: p.name,
      Brand: p.brand,
      Category: p.category,
      Price: p.price,
      Stock: p.stock,
      Featured: p.isFeatured,
      Trending: p.isTrending
    }));
    exportToCSV('PCTech_Products', formatted);
  };

  const handleExportExcel = () => {
    const formatted = products.map((p) => ({
      ID: p.id,
      Name: p.name,
      Brand: p.brand,
      Category: p.category,
      Price: p.price,
      Stock: p.stock,
      Featured: p.isFeatured,
      Trending: p.isTrending
    }));
    exportToExcel('PCTech_Products', formatted);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImportStatus('Parsing file...');
      const parsedData = await parseCSVFile(file);
      setImportStatus(`Importing ${parsedData.length} records...`);
      await AdminService.bulkImportProducts(parsedData);
      setImportStatus('Successfully imported products!');
      fetchProducts();
      setTimeout(() => {
        setShowImportModal(false);
        setImportStatus(null);
      }, 1500);
    } catch (err: any) {
      setImportStatus(`Import failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-white/10">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-cyan-400" /> Hardware Product Catalog
          </h1>
          <p className="text-xs text-slate-400 mt-1">Manage components, specifications, inventory stock, and bulk imports.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5"
          >
            <Download className="w-4 h-4 text-cyan-400" /> Export CSV
          </button>
          <button
            onClick={handleExportExcel}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Export Excel
          </button>
          <button
            onClick={() => setShowImportModal(true)}
            className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-bold text-cyan-300 flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" /> Bulk Import
          </button>
          <Link
            href="/products/new"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-bold shadow-glow flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Product
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 glass-panel rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by title, brand, category..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
          />
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
          >
            <option value="" className="bg-slate-900">All Categories</option>
            <option value="CPU" className="bg-slate-900">CPU</option>
            <option value="GPU" className="bg-slate-900">GPU</option>
            <option value="MOTHERBOARD" className="bg-slate-900">Motherboard</option>
            <option value="RAM" className="bg-slate-900">RAM</option>
            <option value="STORAGE" className="bg-slate-900">Storage</option>
            <option value="PSU" className="bg-slate-900">PSU</option>
            <option value="CABINET" className="bg-slate-900">Cabinet</option>
            <option value="COOLING" className="bg-slate-900">Cooling</option>
            <option value="MONITOR" className="bg-slate-900">Monitor</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-white/5 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-white/10">
              <tr>
                <th className="p-4">Product Info</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status & Badges</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">Loading hardware catalog...</td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">No products found matching criteria.</td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="w-10 h-10 rounded-xl object-cover border border-white/10" />
                        <div>
                          <p className="font-bold text-white text-xs">{p.name}</p>
                          <p className="text-[10px] text-slate-400">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-cyan-400">{p.category}</td>
                    <td className="p-4 font-extrabold text-white">{formatCurrency(p.price)}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold ${p.stock <= 10 ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {p.isFeatured && (
                          <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            Featured
                          </span>
                        )}
                        {p.isTrending && (
                          <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                            Trending
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/products/${p.id}/edit`}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-400"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 glass-panel-glow rounded-3xl border border-cyan-500/30 text-white">
            <h2 className="text-lg font-bold text-white mb-2">Bulk Import CSV / Excel</h2>
            <p className="text-xs text-slate-400 mb-4">Upload CSV with headers: name, brand, category, price, stock</p>
            {importStatus && (
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-300 mb-4">
                {importStatus}
              </div>
            )}
            <input
              type="file"
              accept=".csv,.xlsx"
              onChange={handleFileUpload}
              className="w-full text-xs text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-cyan-500 file:text-slate-950 hover:file:bg-cyan-400 cursor-pointer"
            />
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
