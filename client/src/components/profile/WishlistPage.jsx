import React from 'react';
import { Heart, ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import ProductCard from '../products/ProductCard';

export default function WishlistPage() {
  const { wishlist } = useCart();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      
      <div className="mb-8">
        <div className="flex items-center space-x-2">
          <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
          <h1 className="text-3xl font-extrabold text-white">Your Saved Hardware Wishlist ({wishlist.length})</h1>
        </div>
        <p className="text-xs text-slate-300 mt-1 font-medium">Saved components for future custom builds & price drop alerts</p>
      </div>

      {wishlist.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="glass-panel-glow rounded-3xl p-12 text-center border border-cyan-500/30">
          <Heart className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">Your wishlist is empty</h3>
          <p className="text-xs text-slate-300 mt-1">Explore our catalog and click the heart icon on any component to save it here.</p>
        </div>
      )}

    </div>
  );
}
