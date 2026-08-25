import React, { useState } from 'react';
import { Search, Filter, X, ShoppingCart, Check, Star, ShieldCheck, Cpu, Zap } from 'lucide-react';
import ProductCard from './ProductCard';
import { useCart } from '../../context/CartContext';

export default function ProductsPage({ products, onToggleCompare, comparedProducts }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedSocket, setSelectedSocket] = useState('All');
  const [selectedDdr, setSelectedDdr] = useState('All');
  const [selectedVram, setSelectedVram] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(250000);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const { addToCart, isInWishlist, toggleWishlist } = useCart();

  const categories = ['All', 'CPU', 'GPU', 'Motherboard', 'RAM', 'Storage', 'PSU', 'Cabinet', 'Cooling', 'Monitor', 'Peripheral'];
  const brands = ['All', 'AMD', 'Intel', 'NVIDIA', 'ASUS', 'MSI', 'Gigabyte', 'Corsair', 'Samsung', 'LG', 'Razer'];
  const sockets = ['All', 'LGA1700', 'AM5', 'AM4'];
  const ddrTypes = ['All', 'DDR4', 'DDR5'];
  const vramOptions = ['All', '8GB', '12GB', '16GB', '24GB'];

  const parseSpecs = (p) => {
    try {
      return typeof p.specs === 'string' ? JSON.parse(p.specs) : p.specs || {};
    } catch (e) {
      return {};
    }
  };

  const filteredProducts = products.filter(p => {
    if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
    if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
    if (Number(p.price) > maxPrice) return false;

    const specs = parseSpecs(p);

    if (selectedSocket !== 'All' && specs.socket !== selectedSocket) return false;
    if (selectedDdr !== 'All' && specs.ddrType !== selectedDdr) return false;
    if (selectedVram !== 'All' && specs.vram !== selectedVram) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchBrand = p.brand.toLowerCase().includes(q);
      const matchCat = p.category.toLowerCase().includes(q);
      if (!matchName && !matchBrand && !matchCat) return false;
    }
    return true;
  });

  const selectedSpecs = selectedProduct ? parseSpecs(selectedProduct) : {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      
      {/* Search & Top Controls */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Hardware Catalog</h1>
          <p className="text-xs text-slate-400 mt-1">Explore genuine PC components with verified specifications & compatibility scores</p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search CPU, GPU, Mobo, RAM..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                : 'glass-panel text-slate-300 hover:text-white border-white/10 hover:border-cyan-500/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Grid + Filter Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Filters Sidebar */}
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-panel-glow rounded-3xl p-6 border border-cyan-500/30 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white flex items-center space-x-2">
                <Filter className="w-4 h-4 text-cyan-400" />
                <span>Smart Filters</span>
              </h3>
              <button
                onClick={() => {
                  setSelectedBrand('All');
                  setSelectedCategory('All');
                  setSelectedSocket('All');
                  setSelectedDdr('All');
                  setSelectedVram('All');
                  setMaxPrice(250000);
                  setSearchQuery('');
                }}
                className="text-[10px] font-bold text-cyan-400 hover:underline"
              >
                Reset All
              </button>
            </div>

            {/* Price Filter */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-300 mb-2">
                <span>Max Price</span>
                <span className="text-cyan-400 font-mono">₹{maxPrice.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min={3000}
                max={250000}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>

            {/* Brand Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">Brand</label>
              <div className="space-y-1 max-h-36 overflow-y-auto pr-1 scrollbar-thin">
                {brands.map((b) => (
                  <button
                    key={b}
                    onClick={() => setSelectedBrand(b)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      selectedBrand === b ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30' : 'text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* CPU Socket Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">CPU Socket</label>
              <div className="flex flex-wrap gap-1.5">
                {sockets.map((sock) => (
                  <button
                    key={sock}
                    onClick={() => setSelectedSocket(sock)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all ${
                      selectedSocket === sock
                        ? 'bg-cyan-500/30 text-cyan-300 font-bold border border-cyan-500/40'
                        : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {sock}
                  </button>
                ))}
              </div>
            </div>

            {/* RAM DDR Type Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">RAM DDR Type</label>
              <div className="flex flex-wrap gap-1.5">
                {ddrTypes.map((ddr) => (
                  <button
                    key={ddr}
                    onClick={() => setSelectedDdr(ddr)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all ${
                      selectedDdr === ddr
                        ? 'bg-cyan-500/30 text-cyan-300 font-bold border border-cyan-500/40'
                        : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {ddr}
                  </button>
                ))}
              </div>
            </div>

            {/* GPU VRAM Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">GPU VRAM</label>
              <div className="flex flex-wrap gap-1.5">
                {vramOptions.map((vram) => (
                  <button
                    key={vram}
                    onClick={() => setSelectedVram(vram)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all ${
                      selectedVram === vram
                        ? 'bg-cyan-500/30 text-cyan-300 font-bold border border-cyan-500/40'
                        : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {vram}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Products Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onToggleCompare={onToggleCompare}
                  isCompared={comparedProducts.some(p => p.id === product.id)}
                  onSelectProduct={setSelectedProduct}
                />
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-12 text-center border border-white/10">
              <p className="text-slate-400 text-sm">No hardware components found matching your filter criteria.</p>
            </div>
          )}
        </div>

      </div>

      {/* Detailed Product Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-3xl glass-panel rounded-3xl border border-cyan-500/40 overflow-hidden shadow-2xl p-6 md:p-8 space-y-6">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              
              {/* Product Image & Badges */}
              <div className="relative rounded-2xl bg-slate-950 p-6 flex items-center justify-center border border-white/10 h-64">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="max-h-full max-w-full object-contain filter drop-shadow-2xl"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-mono font-extrabold uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  {selectedProduct.category}
                </span>
              </div>

              {/* Product Details */}
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">{selectedProduct.brand}</p>
                  <h2 className="text-xl font-extrabold text-white mt-1 leading-tight">{selectedProduct.name}</h2>
                </div>

                <div className="flex items-center space-x-2 text-xs font-mono text-amber-400">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-slate-300 font-bold">{selectedProduct.rating || 4.8} / 5.0</span>
                </div>

                <div className="pt-2">
                  <span className="text-xs text-slate-400 block font-mono">Verified Price</span>
                  <p className="text-2xl font-extrabold text-white font-mono">
                    ₹{Number(selectedProduct.price).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex items-center space-x-3 text-xs text-slate-300 font-mono pt-1">
                  <div className="flex items-center space-x-1 text-emerald-400">
                    <ShieldCheck className="w-4 h-4" />
                    <span>In Stock ({selectedProduct.stock || 50} units)</span>
                  </div>
                  <span>•</span>
                  <span>3 Year Warranty</span>
                </div>

                <div className="flex items-center space-x-3 pt-4">
                  <button
                    onClick={() => {
                      addToCart(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs uppercase tracking-wider shadow-glow-cyan flex items-center justify-center space-x-2"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>
                  <button
                    onClick={() => toggleWishlist(selectedProduct)}
                    className="py-3 px-4 rounded-xl glass-panel text-slate-300 hover:text-white border border-white/10 font-bold text-xs"
                  >
                    Wishlist
                  </button>
                </div>

              </div>

            </div>

            {/* Spec Details Table */}
            <div className="pt-4 border-t border-white/10 space-y-3 font-mono text-xs">
              <h4 className="font-extrabold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>Technical Specifications</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-slate-300">
                {Object.entries(selectedSpecs).map(([key, val]) => (
                  <div key={key} className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase block">{key}</span>
                    <span className="font-bold text-cyan-300 line-clamp-1">{String(val)}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
