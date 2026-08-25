'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Sparkles, Image, Video, Tag, Shield, Search } from 'lucide-react';
import { AdminService } from '@/services/api';

export default function NewProductPage() {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('GPU');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('50');
  const [image, setImage] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [warranty, setWarranty] = useState('3 Years Manufacturer Warranty');
  const [tags, setTags] = useState('gaming,ai,gpu,nvidia');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [specsJson, setSpecsJson] = useState('{\n  "socket": "AM5",\n  "cores": "16 Cores / 32 Threads",\n  "clockSpeed": "5.7 GHz"\n}');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    let parsedSpecs = {};
    try {
      parsedSpecs = JSON.parse(specsJson);
    } catch (err) {
      parsedSpecs = { details: specsJson };
    }

    try {
      await AdminService.createProduct({
        name,
        brand,
        category,
        price: Number(price),
        stock: Number(stock),
        image: image || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=600&q=80',
        videoUrl,
        isFeatured,
        isTrending,
        warranty,
        tags: tags.split(',').map((t) => t.trim()),
        seoTitle,
        seoDescription,
        specs: parsedSpecs
      });
      router.push('/products');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create product');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/products" className="text-xs font-bold text-slate-400 hover:text-cyan-400 flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Link>
        <h1 className="text-xl font-extrabold text-white">Add New Hardware Product</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {error}
          </div>
        )}

        {/* Basic Details */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Product Title</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. NVIDIA GeForce RTX 4090 24GB"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Brand</label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. ASUS / MSI / AMD / Intel"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white bg-slate-900"
              >
                <option value="CPU">CPU</option>
                <option value="GPU">GPU</option>
                <option value="MOTHERBOARD">Motherboard</option>
                <option value="RAM">RAM</option>
                <option value="STORAGE">Storage</option>
                <option value="PSU">Power Supply (PSU)</option>
                <option value="CABINET">Cabinet / Case</option>
                <option value="COOLING">Cooling</option>
                <option value="MONITOR">Monitor</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Price ($ USD)</label>
              <input
                type="number"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="1599.99"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Initial Stock Units</label>
              <input
                type="number"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>
          </div>
        </div>

        {/* Media & Tags */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider">Media & Badges</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Image URL</label>
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Product Video URL (Optional)</label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/embed/..."
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-900 border-white/20 text-blue-600"
              />
              Mark as Featured Product
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={isTrending}
                onChange={(e) => setIsTrending(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-900 border-white/20 text-blue-600"
              />
              Mark as Trending Product
            </label>
          </div>
        </div>

        {/* Specifications & SEO */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider">Specifications & Meta</h2>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Specifications JSON</label>
            <textarea
              rows={4}
              value={specsJson}
              onChange={(e) => setSpecsJson(e.target.value)}
              className="w-full p-3 rounded-xl glass-input text-xs font-mono text-cyan-300"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Warranty Term</label>
              <input
                type="text"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Tags (Comma Separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-sm shadow-glow flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" /> Save Product to Catalog
        </button>
      </form>
    </div>
  );
}
