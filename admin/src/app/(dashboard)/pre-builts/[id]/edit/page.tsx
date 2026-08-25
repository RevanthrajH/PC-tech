'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Layers,
  ArrowLeft,
  Save,
  Cpu,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { AdminService } from '@/services/api';
import { Product, PreBuiltPC } from '@/types/admin';

export default function EditPreBuiltPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('GAMING');
  const [purpose, setPurpose] = useState('Gaming & Streaming');
  const [description, setDescription] = useState('');
  const [totalPrice, setTotalPrice] = useState<number | ''>('');
  const [discountPrice, setDiscountPrice] = useState<number | ''>('');
  const [warranty, setWarranty] = useState('3 Years Onsite Warranty');
  const [stock, setStock] = useState<number>(10);
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK'>('ACTIVE');
  const [image, setImage] = useState('');
  const [performanceTags, setPerformanceTags] = useState('');
  const [recommendedWorkloads, setRecommendedWorkloads] = useState('');
  const [recommendedSoftware, setRecommendedSoftware] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);

  // Component Selection IDs
  const [selectedCpu, setSelectedCpu] = useState('');
  const [selectedGpu, setSelectedGpu] = useState('');
  const [selectedMobo, setSelectedMobo] = useState('');
  const [selectedRam, setSelectedRam] = useState('');
  const [selectedStorage, setSelectedStorage] = useState('');
  const [selectedPsu, setSelectedPsu] = useState('');
  const [selectedCabinet, setSelectedCabinet] = useState('');
  const [selectedCooler, setSelectedCooler] = useState('');

  // Fetch Products and Pre-Built Details
  useEffect(() => {
    if (!id) return;
    Promise.all([
      AdminService.getProducts(),
      AdminService.getPreBuilts()
    ])
      .then(([prodRes, pbRes]) => {
        if (prodRes.data?.products) {
          setProducts(prodRes.data.products);
        }
        const found = pbRes.data?.preBuilts?.find((p: PreBuiltPC) => p.id === id);
        if (found) {
          setName(found.name);
          setCategory(found.category);
          setPurpose(found.purpose);
          setDescription(found.description || '');
          setTotalPrice(found.totalPrice);
          setDiscountPrice(found.discountPrice || '');
          setWarranty(found.warranty || '3 Years Onsite Warranty');
          setStock(found.stock);
          setStatus(found.status);
          setImage(Array.isArray(found.images) && found.images.length > 0 ? found.images[0] : '');
          setPerformanceTags(Array.isArray(found.performanceTags) ? found.performanceTags.join(', ') : '');
          setRecommendedWorkloads(Array.isArray(found.recommendedWorkloads) ? found.recommendedWorkloads.join(', ') : '');
          setRecommendedSoftware(Array.isArray(found.recommendedSoftware) ? found.recommendedSoftware.join(', ') : '');
          setIsFeatured(Boolean(found.isFeatured));

          const comp = found.components || {};
          if (comp.CPU?.id) setSelectedCpu(comp.CPU.id);
          if (comp.GPU?.id) setSelectedGpu(comp.GPU.id);
          if (comp.Motherboard?.id) setSelectedMobo(comp.Motherboard.id);
          if (comp.RAM?.id) setSelectedRam(comp.RAM.id);
          if (comp.Storage?.id) setSelectedStorage(comp.Storage.id);
          if (comp.PSU?.id) setSelectedPsu(comp.PSU.id);
          if (comp.Cabinet?.id) setSelectedCabinet(comp.Cabinet.id);
          if (comp.Cooling?.id) setSelectedCooler(comp.Cooling.id);
        }
      })
      .catch((err) => console.error('Failed to load build details', err))
      .finally(() => setIsLoading(false));
  }, [id]);

  const getByCategory = (cat: string) => products.filter(p => p.category === cat);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !totalPrice) {
      setErrorMessage('Please fill in all required fields (Name and Total Price).');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const componentsMap: Record<string, any> = {};
    if (selectedCpu) componentsMap.CPU = products.find(p => p.id === selectedCpu);
    if (selectedGpu) componentsMap.GPU = products.find(p => p.id === selectedGpu);
    if (selectedMobo) componentsMap.Motherboard = products.find(p => p.id === selectedMobo);
    if (selectedRam) componentsMap.RAM = products.find(p => p.id === selectedRam);
    if (selectedStorage) componentsMap.Storage = products.find(p => p.id === selectedStorage);
    if (selectedPsu) componentsMap.PSU = products.find(p => p.id === selectedPsu);
    if (selectedCabinet) componentsMap.Cabinet = products.find(p => p.id === selectedCabinet);
    if (selectedCooler) componentsMap.Cooling = products.find(p => p.id === selectedCooler);

    const payload = {
      name,
      category,
      purpose,
      description,
      components: componentsMap,
      totalPrice: Number(totalPrice),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      warranty,
      stock: Number(stock),
      status,
      images: image ? [image] : [],
      performanceTags: performanceTags.split(',').map(s => s.trim()).filter(Boolean),
      recommendedWorkloads: recommendedWorkloads.split(',').map(s => s.trim()).filter(Boolean),
      recommendedSoftware: recommendedSoftware.split(',').map(s => s.trim()).filter(Boolean),
      isFeatured
    };

    try {
      await AdminService.updatePreBuilt(id, payload);
      router.push('/pre-builts');
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to update pre-built PC.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center text-slate-400 glass-panel rounded-3xl">Loading build specification...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex items-center justify-between p-6 glass-panel rounded-3xl border border-white/10">
        <div className="flex items-center gap-3">
          <Link
            href="/pre-builts"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" /> Edit Pre-Built PC
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">Modify component pairings, pricing, and active inventory status.</p>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {errorMessage}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: General Info */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" /> 1. Build Overview & Pricing
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Build Name (required)</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Build Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
              >
                <option value="GAMING" className="bg-slate-900">Gaming</option>
                <option value="ENGINEERING" className="bg-slate-900">Engineering</option>
                <option value="CREATOR" className="bg-slate-900">Creator</option>
                <option value="DATA_SCIENCE" className="bg-slate-900">AI & Data Science</option>
                <option value="OFFICE" className="bg-slate-900">Office & Business</option>
                <option value="PERFORMANCE" className="bg-slate-900">Performance</option>
                <option value="BUDGET" className="bg-slate-900">Budget</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Primary Purpose</label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Total Price (₹, required)</label>
              <input
                type="number"
                required
                value={totalPrice}
                onChange={(e) => setTotalPrice(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Discount Price (₹, optional)</label>
              <input
                type="number"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white font-mono focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 text-xs rounded-xl glass-input text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Stock Quantity</label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Availability Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
              >
                <option value="ACTIVE" className="bg-slate-900">ACTIVE</option>
                <option value="INACTIVE" className="bg-slate-900">INACTIVE</option>
                <option value="OUT_OF_STOCK" className="bg-slate-900">OUT OF STOCK</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Warranty</label>
              <input
                type="text"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Hardware Components Selection */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" /> 2. Selected Hardware Components
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* CPU */}
            <div>
              <label className="block text-slate-400 font-bold mb-1.5">Processor (CPU)</label>
              <select
                value={selectedCpu}
                onChange={(e) => setSelectedCpu(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-white focus:outline-none"
              >
                <option value="" className="bg-slate-900">Select Processor...</option>
                {getByCategory('CPU').map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.name} (₹{Number(p.price).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            {/* GPU */}
            <div>
              <label className="block text-slate-400 font-bold mb-1.5">Graphics Card (GPU)</label>
              <select
                value={selectedGpu}
                onChange={(e) => setSelectedGpu(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-white focus:outline-none"
              >
                <option value="" className="bg-slate-900">Select Graphics Card...</option>
                {getByCategory('GPU').map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.name} (₹{Number(p.price).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            {/* Motherboard */}
            <div>
              <label className="block text-slate-400 font-bold mb-1.5">Motherboard</label>
              <select
                value={selectedMobo}
                onChange={(e) => setSelectedMobo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-white focus:outline-none"
              >
                <option value="" className="bg-slate-900">Select Motherboard...</option>
                {getByCategory('MOTHERBOARD').map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.name} (₹{Number(p.price).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            {/* RAM */}
            <div>
              <label className="block text-slate-400 font-bold mb-1.5">Memory (RAM)</label>
              <select
                value={selectedRam}
                onChange={(e) => setSelectedRam(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-white focus:outline-none"
              >
                <option value="" className="bg-slate-900">Select RAM...</option>
                {getByCategory('RAM').map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.name} (₹{Number(p.price).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            {/* Storage */}
            <div>
              <label className="block text-slate-400 font-bold mb-1.5">Storage (SSD / NVMe)</label>
              <select
                value={selectedStorage}
                onChange={(e) => setSelectedStorage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-white focus:outline-none"
              >
                <option value="" className="bg-slate-900">Select Storage...</option>
                {getByCategory('STORAGE').map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.name} (₹{Number(p.price).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            {/* PSU */}
            <div>
              <label className="block text-slate-400 font-bold mb-1.5">Power Supply (PSU)</label>
              <select
                value={selectedPsu}
                onChange={(e) => setSelectedPsu(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-white focus:outline-none"
              >
                <option value="" className="bg-slate-900">Select PSU...</option>
                {getByCategory('PSU').map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.name} (₹{Number(p.price).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            {/* Cabinet */}
            <div>
              <label className="block text-slate-400 font-bold mb-1.5">Cabinet / Chassis</label>
              <select
                value={selectedCabinet}
                onChange={(e) => setSelectedCabinet(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-white focus:outline-none"
              >
                <option value="" className="bg-slate-900">Select Cabinet...</option>
                {getByCategory('CABINET').map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.name} (₹{Number(p.price).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            {/* Cooler */}
            <div>
              <label className="block text-slate-400 font-bold mb-1.5">CPU Cooler</label>
              <select
                value={selectedCooler}
                onChange={(e) => setSelectedCooler(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-white focus:outline-none"
              >
                <option value="" className="bg-slate-900">Select Cooler...</option>
                {getByCategory('COOLING').map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.name} (₹{Number(p.price).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Media & Tags */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" /> 3. Marketing, Media & Recommendation Tags
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Product Image URL</label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Performance Tags (comma-separated)</label>
            <input
              type="text"
              value={performanceTags}
              onChange={(e) => setPerformanceTags(e.target.value)}
              className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Recommended Workloads (comma-separated)</label>
            <input
              type="text"
              value={recommendedWorkloads}
              onChange={(e) => setRecommendedWorkloads(e.target.value)}
              className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Recommended Software / Games (comma-separated)</label>
            <input
              type="text"
              value={recommendedSoftware}
              onChange={(e) => setRecommendedSoftware(e.target.value)}
              className="w-full px-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isFeatured"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="rounded text-cyan-500 focus:ring-cyan-400 bg-slate-900 border-white/20"
            />
            <label htmlFor="isFeatured" className="text-xs font-bold text-slate-200 cursor-pointer">
              Mark as Featured Build (Prominently displayed in pre-built catalog)
            </label>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <Link
            href="/pre-builts"
            className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-xs font-bold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-bold shadow-glow hover:shadow-glow-cyan transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> Update Pre-Built PC
          </button>
        </div>

      </form>
    </div>
  );
}
