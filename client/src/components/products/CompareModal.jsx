import React from 'react';
import { X, SlidersHorizontal, Trash2, CheckCircle, AlertTriangle, ShieldAlert } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CompareModal({ comparedProducts, onRemoveFromCompare, onClose }) {
  const { addToCart } = useCart();

  if (!comparedProducts || comparedProducts.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-5xl bg-[#090d16] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-x-auto max-h-[90vh]">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-400">
            <SlidersHorizontal className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white">Hardware Spec Comparison Matrix</h3>
            <p className="text-xs text-slate-300 font-medium">Comparing {comparedProducts.length} selected components side-by-side</p>
          </div>
        </div>

        {/* Comparison Grid Table */}
        <div className="min-w-[650px]">
          <div className="grid grid-cols-5 gap-4 border-b border-white/10 pb-4 mb-4 font-bold text-xs text-slate-400 font-mono">
            <div className="col-span-1">Attributes</div>
            {comparedProducts.map(prod => (
              <div key={prod.id} className="col-span-1 text-center relative group">
                <button
                  onClick={() => onRemoveFromCompare(prod.id)}
                  className="absolute -top-2 -right-2 p-1 bg-rose-500 text-white rounded-full opacity-80 hover:opacity-100 transition-opacity"
                  title="Remove from comparison"
                >
                  <X className="w-3 h-3" />
                </button>
                <div className="w-16 h-16 mx-auto mb-2 rounded-xl bg-slate-950 p-1 flex items-center justify-center border border-white/10">
                  <img src={prod.image} alt={prod.name} className="max-h-full object-contain" />
                </div>
                <p className="text-xs font-bold text-white line-clamp-2">{prod.name}</p>
                <p className="text-[10px] text-cyan-400 font-extrabold font-mono mt-1">₹{prod.price.toLocaleString('en-IN')}</p>
              </div>
            ))}
          </div>

          {/* Spec Rows */}
          {[
            { label: "Category", getKey: (p) => p.category },
            { label: "Brand", getKey: (p) => p.brand },
            { label: "Rating", getKey: (p) => `⭐ ${p.rating} / 5.0` },
            { label: "In Stock", getKey: (p) => p.stock > 0 ? `${p.stock} units available` : 'Out of stock' },
            { label: "Key Specs", getKey: (p) => {
                const s = typeof p.specs === 'string' ? JSON.parse(p.specs) : p.specs || {};
                return Object.entries(s).map(([k, v]) => `${k}: ${v}`).join(' | ');
              }
            }
          ].map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-5 gap-4 py-3 border-b border-white/10 text-xs items-center">
              <div className="col-span-1 font-bold text-slate-400 font-mono">{row.label}</div>
              {comparedProducts.map(prod => (
                <div key={prod.id} className="col-span-1 text-center text-slate-200 font-medium">
                  {row.getKey(prod)}
                </div>
              ))}
            </div>
          ))}

          {/* Action Row */}
          <div className="grid grid-cols-5 gap-4 pt-6 items-center">
            <div className="col-span-1"></div>
            {comparedProducts.map(prod => (
              <div key={prod.id} className="col-span-1 text-center">
                <button
                  onClick={() => addToCart(prod)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-xs transition-all shadow-glow hover:shadow-glow-cyan"
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>

        </div>

      </div>
    </div>
  );
}
