import React from 'react';
import { ShoppingCart, Heart, SlidersHorizontal, Eye } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function ProductCard({ product, onToggleCompare, isCompared, onSelectProduct }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();

  const specs = React.useMemo(() => {
    try {
      return typeof product.specs === 'string' ? JSON.parse(product.specs) : product.specs || {};
    } catch (e) {
      return {};
    }
  }, [product.specs]);

  const inWishlist = isInWishlist(product.id);

  return (
    <div className="group relative rounded-3xl glass-card border border-white/10 overflow-hidden flex flex-col justify-between p-6 hover:border-cyan-500/50 transition-all duration-300 shadow-xl hover:shadow-glow-cyan">
      
      {/* Category & Badge Row */}
      <div>
        <div className="flex items-center justify-between mb-4 font-mono">
          <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            {product.category}
          </span>
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => toggleWishlist(product)}
              className={`p-2 rounded-xl transition-all ${
                inWishlist ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-sm' : 'bg-slate-900/80 text-slate-400 hover:text-rose-400 border border-slate-800'
              }`}
              title="Add to Wishlist"
            >
              <Heart className={`w-3.5 h-3.5 ${inWishlist ? 'fill-rose-400' : ''}`} />
            </button>
            {onToggleCompare && (
              <button
                onClick={() => onToggleCompare(product)}
                className={`p-2 rounded-xl transition-all ${
                  isCompared ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm' : 'bg-slate-900/80 text-slate-400 hover:text-cyan-400 border border-slate-800'
                }`}
                title="Compare Component"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>
            )}
            {onSelectProduct && (
              <button
                onClick={() => onSelectProduct(product)}
                className="p-2 rounded-xl bg-slate-900/80 text-slate-400 hover:text-cyan-300 border border-slate-800 transition-all"
                title="Quick View Details"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Product Image */}
        <div 
          onClick={() => onSelectProduct && onSelectProduct(product)}
          className="relative w-full h-44 mb-4 rounded-2xl overflow-hidden bg-slate-950/80 p-3 flex items-center justify-center cursor-pointer group-hover:scale-105 transition-transform duration-300 border border-white/10"
        >
          <img
            src={product.image}
            alt={product.name}
            className="max-h-full max-w-full object-contain filter drop-shadow-xl"
          />
          {product.isFeatured && (
            <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-extrabold uppercase tracking-wider bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow">
              Featured
            </span>
          )}
        </div>

        {/* Brand & Name */}
        <div className="mb-3 font-sans cursor-pointer" onClick={() => onSelectProduct && onSelectProduct(product)}>
          <p className="text-[10px] font-bold font-mono uppercase tracking-wider text-cyan-400/80">{product.brand}</p>
          <h4 className="text-sm font-extrabold text-white line-clamp-2 mt-0.5 group-hover:text-cyan-300 transition-colors">
            {product.name}
          </h4>
        </div>

        {/* Dynamic Key Specs Pills */}
        <div className="flex flex-wrap gap-1.5 mb-4 font-mono text-[10px]">
          {specs.socket && (
            <span className="px-2.5 py-0.5 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-300">
              Socket: {specs.socket}
            </span>
          )}
          {specs.vram && (
            <span className="px-2.5 py-0.5 rounded-lg bg-slate-900/90 border border-cyan-500/30 text-cyan-300 font-bold">
              {specs.vram}
            </span>
          )}
          {specs.ddrType && (
            <span className="px-2.5 py-0.5 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-300">
              {specs.ddrType}
            </span>
          )}
          {specs.wattage && (
            <span className="px-2.5 py-0.5 rounded-lg bg-slate-900/90 border border-amber-500/30 text-amber-300">
              {specs.wattage}W
            </span>
          )}
        </div>
      </div>

      {/* Pricing & Add to Cart */}
      <div className="pt-3 border-t border-white/10 flex items-center justify-between font-mono">
        <div>
          <span className="text-[10px] text-slate-400 block font-sans">Price</span>
          <p className="text-base font-extrabold text-white">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </p>
        </div>

        <button
          onClick={() => addToCart(product)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-[11px] uppercase tracking-wider shadow-glow hover:shadow-glow-cyan flex items-center space-x-1.5 transition-all"
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

    </div>
  );
}
