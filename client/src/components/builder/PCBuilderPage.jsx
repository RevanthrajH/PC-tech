import React, { useState } from 'react';
import { Trash2, Plus, ShieldAlert, AlertTriangle, CheckCircle2, ShoppingCart } from 'lucide-react';
import { useBuilder } from '../../context/BuilderContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function PCBuilderPage({ products, setActiveTab, onOpenCompare }) {
  const { selectedComponents, selectComponent, removeComponent, clearBuild, compatibility, totalPrice, totalCount } = useBuilder();
  const { addCustomBuildToCart } = useCart();
  const { user } = useAuth();
  
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('CPU');

  const categories = [
    'CPU', 'Motherboard', 'GPU', 'RAM', 'Storage', 'PSU', 'Cabinet', 'Cooling', 'Monitor', 'Peripheral'
  ];

  // Available products for active category tab
  const availableForCategory = products.filter(p => p.category === activeCategoryFilter);

  const handleAddEntireBuildToCart = () => {
    addCustomBuildToCart(selectedComponents, 'Custom AI OptiBuild');
    setActiveTab('cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      
      {/* Header & Live Meter Bar */}
      <div className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">
              INTERACTIVE BUILD ENGINE
            </span>
            <span className="text-xs text-slate-400">Step-by-Step Custom Assembly</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white mt-1">Build Your Custom PC</h1>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={clearBuild}
            className="px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70 hover:border-cyan-500/40 text-slate-400 hover:text-white font-bold text-xs transition-all flex items-center space-x-1.5"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset Build</span>
          </button>

          <button
            onClick={handleAddEntireBuildToCart}
            disabled={totalCount === 0}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center space-x-2 disabled:opacity-50"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Add Build to Cart (₹{totalPrice.toLocaleString('en-IN')})</span>
          </button>
        </div>
      </div>

      {/* Real-time Hardware Compatibility Warning Banner */}
      <div className="mb-8">
        {compatibility.errors.length > 0 ? (
          <div className="p-5 rounded-2xl bg-rose-500/10 border-2 border-rose-500/40 space-y-3">
            <div className="flex items-center space-x-2 text-rose-400 font-extrabold text-sm">
              <ShieldAlert className="w-5 h-5 animate-bounce" />
              <span>INCOMPATIBILITY DETECTED ({compatibility.errors.length} Critical Issue)</span>
            </div>
            {compatibility.errors.map((err, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-200">
                <span className="font-bold">{err.title}: </span>
                <span>{err.message}</span>
              </div>
            ))}
          </div>
        ) : compatibility.warnings.length > 0 ? (
          <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
            <div className="flex items-center space-x-2 text-amber-400 font-extrabold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>HARDWARE OPTIMIZATION WARNING</span>
            </div>
            {compatibility.warnings.map((warn, idx) => (
              <div key={idx} className="text-xs text-amber-200">
                <span className="font-bold">{warn.title}: </span>
                <span>{warn.message}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-2xl glass-panel-glow border border-cyan-500/30 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-cyan-400 font-extrabold text-xs">
              <CheckCircle2 className="w-4 h-4" />
              <span>ALL SELECTED HARDWARE IS 100% COMPATIBLE</span>
            </div>
            <div className="flex items-center space-x-4 text-xs font-bold text-slate-300 font-mono">
              <span>Estimated Power Draw: <strong className="text-amber-300">{compatibility.totalWatts}W</strong></span>
              <span>Recommended PSU: <strong className="text-cyan-300">{compatibility.recommendedPsu}W</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* Builder Layout: Left Slot List & Right Picker Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Selected Component Slot List (Left Column) */}
        <div className="lg:col-span-6 space-y-3">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 mb-4 font-mono">
            Components Slot Breakdown ({totalCount} / 10 Selected)
          </h3>

          {categories.map((cat) => {
            const selected = selectedComponents[cat];

            return (
              <div
                key={cat}
                onClick={() => setActiveCategoryFilter(cat)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  activeCategoryFilter === cat
                    ? 'bg-slate-900/90 border-cyan-500/50 shadow-glow-cyan'
                    : 'glass-panel border-white/10 hover:border-cyan-500/40'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs font-mono ${
                    selected ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-slate-950 text-slate-500 border border-slate-800'
                  }`}>
                    {cat.substring(0, 3)}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">{cat}</span>
                    {selected ? (
                      <h4 className="text-xs font-bold text-white line-clamp-1">{selected.name}</h4>
                    ) : (
                      <p className="text-xs text-slate-500 italic">No {cat} selected</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {selected ? (
                    <>
                      <span className="text-xs font-extrabold text-white font-mono">₹{selected.price.toLocaleString('en-IN')}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); removeComponent(cat); }}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button className="px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/30 text-cyan-300 text-xs font-bold transition-all flex items-center space-x-1 hover:border-cyan-400">
                      <Plus className="w-3.5 h-3.5" />
                      <span>Select</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Picker Catalog for Active Category */}
        <div className="lg:col-span-6 space-y-4">
          
          <div className="flex items-center justify-between bg-slate-900/90 p-4 rounded-2xl border border-white/10">
            <h3 className="text-sm font-extrabold text-white flex items-center space-x-2">
              <span>Choose {activeCategoryFilter}</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-300 font-mono">
                {availableForCategory.length} Options
              </span>
            </h3>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1 scrollbar-thin">
            {availableForCategory.map((product) => {
              const isSelected = selectedComponents[activeCategoryFilter]?.id === product.id;

              return (
                <div
                  key={product.id}
                  className={`p-4 rounded-2xl glass-card border transition-all flex items-center justify-between ${
                    isSelected ? 'border-cyan-500 bg-cyan-950/20 shadow-glow-cyan' : 'border-white/10 hover:border-cyan-500/40'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <img src={product.image} alt={product.name} className="w-14 h-14 object-contain bg-slate-950 p-1.5 rounded-xl border border-white/10" />
                    <div>
                      <span className="text-[10px] font-black text-cyan-400 uppercase font-mono">{product.brand}</span>
                      <h4 className="text-xs font-bold text-white">{product.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Rating ⭐ {product.rating}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-black text-white font-mono">₹{product.price.toLocaleString('en-IN')}</p>
                    <button
                      onClick={() => selectComponent(activeCategoryFilter, product)}
                      className={`mt-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

    </div>
  );
}
