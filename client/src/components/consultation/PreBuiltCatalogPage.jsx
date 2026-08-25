import React, { useState, useEffect } from 'react';
import {
  Layers,
  Search,
  Filter,
  ShoppingCart,
  PhoneCall,
  Package,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  Info,
  ChevronRight,
  X
} from 'lucide-react';
import axios from 'axios';
import { useCart } from '../../context/CartContext';
import PreOrderModal from './PreOrderModal';
import ExpertCallModal from './ExpertCallModal';

export default function PreBuiltCatalogPage({ setActiveTab }) {
  const { addCustomBuildToCart } = useCart();

  const [preBuilts, setPreBuilts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDetailBuild, setSelectedDetailBuild] = useState(null);

  const [selectedBuildForPreOrder, setSelectedBuildForPreOrder] = useState(null);
  const [selectedBuildForCall, setSelectedBuildForCall] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    axios.get('/api/pre-builts')
      .then(res => {
        if (res.data?.preBuilts) {
          setPreBuilts(res.data.preBuilts);
        }
      })
      .catch(err => console.error('Failed to load pre-built catalog', err))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredList = preBuilts.filter(p => {
    const matchesCat = selectedCategory === 'ALL' || p.category.toUpperCase() === selectedCategory.toUpperCase();
    const matchesSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.purpose.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleAddToCart = (build) => {
    if (!build.components) return;
    addCustomBuildToCart(build.components, build.name);
    setActiveTab('cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-white font-sans animate-fadeIn space-y-8">
      
      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold shadow-glow">
          <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
          <span>Turn-Key Official Systems</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
          Engineered Pre-Built PCs
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Zero wait-time, fully assembled, and lab-stress-tested configurations. Backed by a 3-Year Onsite Replacement Warranty.
        </p>
        <div className="pt-2">
          <button
            onClick={() => setActiveTab('consultation')}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 hover:from-blue-500 hover:to-cyan-300 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all"
          >
            Need Guidance? Try Our Smart PC Consultation →
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="p-4 rounded-2xl glass-panel border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Category Pills (Part 13) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin w-full sm:w-auto">
          {[
            { id: 'ALL', label: 'All Pre-Builts' },
            { id: 'GAMING', label: 'Gaming PCs' },
            { id: 'ENGINEERING', label: 'Engineering PCs' },
            { id: 'CREATOR', label: 'Creator PCs' },
            { id: 'DATA_SCIENCE', label: 'Data Science PCs' },
            { id: 'OFFICE', label: 'Office PCs' },
            { id: 'PERFORMANCE', label: 'Performance PCs' },
            { id: 'BUDGET', label: 'Budget PCs' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pre-builts by name..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
          />
        </div>
      </div>

      {/* Pre-Built Rigs Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-slate-400 glass-panel rounded-3xl border border-white/10">
          Loading pre-built hardware configurations...
        </div>
      ) : filteredList.length === 0 ? (
        <div className="p-12 text-center text-slate-400 glass-panel rounded-3xl border border-white/10">
          No pre-built systems found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredList.map((build) => {
            const comp = build.components || {};
            const img = Array.isArray(build.images) && build.images.length > 0
              ? build.images[0]
              : "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&auto=format&fit=crop";

            return (
              <div
                key={build.id}
                className="glass-card rounded-3xl border border-white/10 hover:border-cyan-500/40 transition-all flex flex-col justify-between overflow-hidden group shadow-2xl"
              >
                <div>
                  {/* Image & Badges */}
                  <div className="relative h-52 w-full overflow-hidden bg-slate-950">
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
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/90 text-slate-950 font-bold text-[9px] uppercase tracking-wider">
                          FEATURED
                        </span>
                      )}
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> {build.stock} IN STOCK
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                      <span className="font-mono text-cyan-300 font-bold text-xs bg-slate-900/80 px-2.5 py-1 rounded-lg border border-white/10">
                        {build.purpose}
                      </span>
                      <span className="text-slate-300 text-[11px] bg-slate-900/80 px-2 py-1 rounded-lg">
                        ⭐ {build.rating || 4.9}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-base font-extrabold text-white group-hover:text-cyan-300 transition-colors">
                        {build.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {build.description}
                      </p>
                    </div>

                    {/* Performance Tags (Part 13) */}
                    <div className="flex flex-wrap gap-1.5">
                      {Array.isArray(build.performanceTags) && build.performanceTags.map((tag, tIdx) => (
                        <span key={tIdx} className="px-2 py-0.5 rounded-md bg-white/5 text-cyan-300 text-[10px] font-mono border border-cyan-500/20">
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Key Specs Breakdown */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-3 border-t border-white/5">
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

                {/* Pricing & Footer Actions */}
                <div className="p-6 bg-white/5 border-t border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Price</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-extrabold text-white font-mono">
                          ₹{Number(build.discountPrice || build.totalPrice).toLocaleString('en-IN')}
                        </span>
                        {build.discountPrice && (
                          <span className="text-xs text-slate-500 line-through font-mono">
                            ₹{Number(build.totalPrice).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedDetailBuild(build)}
                      className="text-xs font-bold text-cyan-400 hover:underline"
                    >
                      Inspect Specs →
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleAddToCart(build)}
                      className="py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan transition-all flex items-center justify-center gap-1"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Buy</span>
                    </button>

                    <button
                      onClick={() => setSelectedBuildForPreOrder(build)}
                      className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold text-xs transition-all flex items-center justify-center gap-1"
                    >
                      <Package className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Pre-Order</span>
                    </button>

                    <button
                      onClick={() => setSelectedBuildForCall(build)}
                      className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold text-xs transition-all flex items-center justify-center gap-1"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Consult</span>
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Inspect Specs Modal */}
      {selectedDetailBuild && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl glass-panel-glow rounded-3xl border border-cyan-500/40 bg-[#090d16]/95 p-6 text-white relative shadow-2xl overflow-hidden space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase">
                  {selectedDetailBuild.category} BUILD SPECIFICATION
                </span>
                <h3 className="text-xl font-extrabold text-white mt-1">{selectedDetailBuild.name}</h3>
              </div>
              <button
                onClick={() => setSelectedDetailBuild(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{selectedDetailBuild.description}</p>

            {/* Component Slots */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs max-h-72 overflow-y-auto pr-1 scrollbar-thin">
              {Object.entries(selectedDetailBuild.components || {}).map(([cat, item]) => (
                <div key={cat} className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                  <div className="truncate mr-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">{cat}</span>
                    <span className="font-bold text-white text-xs truncate block">{item?.name || 'In-Stock Component'}</span>
                  </div>
                  <span className="font-mono text-cyan-300 font-bold text-xs shrink-0">
                    ₹{Number(item?.price || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Price</span>
                <span className="text-2xl font-extrabold text-white font-mono">
                  ₹{Number(selectedDetailBuild.discountPrice || selectedDetailBuild.totalPrice).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleAddToCart(selectedDetailBuild);
                    setSelectedDetailBuild(null);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan"
                >
                  Buy This PC
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pre-Order Modal */}
      {selectedBuildForPreOrder && (
        <PreOrderModal
          isOpen={true}
          onClose={() => setSelectedBuildForPreOrder(null)}
          build={selectedBuildForPreOrder}
        />
      )}

      {/* Expert Call Modal */}
      {selectedBuildForCall && (
        <ExpertCallModal
          isOpen={true}
          onClose={() => setSelectedBuildForCall(null)}
          build={selectedBuildForCall}
        />
      )}

    </div>
  );
}
