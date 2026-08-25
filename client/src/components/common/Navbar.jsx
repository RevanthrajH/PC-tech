import React from 'react';
import { Cpu, Mic, ShoppingCart, Heart, User, SlidersHorizontal, Sparkles, ShieldCheck, Layers, HelpCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useAI } from '../../context/AIContext';

export default function Navbar({ activeTab, setActiveTab, onOpenCart, onOpenCompare }) {
  const { user, openAuthModal, logout } = useAuth();
  const { cartItems, wishlist } = useCart();
  const { setIsVoiceModalOpen } = useAI();

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 bg-[#090d16]/85 backdrop-blur-xl shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <div 
            onClick={() => setActiveTab('home')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-indigo-600 p-0.5 shadow-glow group-hover:scale-105 transition-transform flex items-center justify-center">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-lg font-extrabold tracking-tight font-sans uppercase text-white">
                  PC BUILDER
                </span>
                <span className="px-2 py-0.5 text-[9px] font-extrabold font-mono uppercase rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  AI
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 font-mono text-xs">
            {[
              { id: 'home', label: 'Services' },
              { id: 'consultation', label: 'PC Consultation', icon: Sparkles, badge: 'EXPERT' },
              { id: 'pre-builts', label: 'Pre-Built PCs', icon: Layers },
              { id: 'builder', label: 'PC Builder', icon: Cpu, badge: 'LIVE' },
              { id: 'ai-advisor', label: 'AI Advisor', icon: Sparkles },
              { id: 'products', label: 'Shop' },
              { id: 'support', label: 'Contact' },
              ...(user?.role === 'ADMIN' ? [{ id: 'admin', label: 'Admin', icon: ShieldCheck }] : [])
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3.5 py-2 rounded-xl font-bold transition-all uppercase tracking-wider flex items-center space-x-1.5 ${
                  activeTab === tab.id
                    ? 'text-white bg-gradient-to-r from-blue-600 to-cyan-500 shadow-glow-cyan'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="ml-1 text-[9px] font-black px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-3">
            
            {/* AI Voice Assistant Trigger */}
            <button
              onClick={() => setIsVoiceModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600/30 to-cyan-500/20 hover:from-blue-600/40 hover:to-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-semibold shadow-glow transition-all flex items-center space-x-2"
              title="Activate AI Voice Assistant"
            >
              <Mic className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="hidden sm:inline font-bold">Voice AI</span>
            </button>

            {/* Compare Trigger */}
            <button
              onClick={onOpenCompare}
              className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70 hover:border-cyan-500/50 text-slate-300 hover:text-white transition-all relative"
              title="Product Comparison Matrix"
            >
              <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            </button>

            {/* Wishlist */}
            <button
              onClick={() => setActiveTab('wishlist')}
              className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70 hover:border-cyan-500/50 text-slate-300 hover:text-rose-400 transition-all relative"
              title="Wishlist"
            >
              <Heart className="w-4 h-4 text-rose-400" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center shadow-md">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 transition-all relative"
              title="View Shopping Cart"
            >
              <ShoppingCart className="w-4 h-4 text-cyan-300" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-cyan-500 text-slate-950 font-extrabold rounded-full text-[9px] flex items-center justify-center shadow-glow-cyan animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Profile / Auth Button */}
            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 p-1.5 pr-3 rounded-xl bg-slate-900/80 border border-slate-700/70 hover:border-cyan-500/50 transition-all">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 flex items-center justify-center text-white font-bold text-xs shadow-glow">
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-xs font-bold font-mono text-slate-200 hidden md:inline truncate max-w-[90px]">
                    {user.name}
                  </span>
                </button>

                <div className="absolute right-0 mt-2 w-52 py-2 glass-panel-glow border border-cyan-500/30 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="px-4 py-2 border-b border-white/10">
                    <p className="text-xs font-bold text-white font-sans">{user.name}</p>
                    <p className="text-[10px] text-cyan-400 truncate font-mono">{user.email}</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('profile')}
                    className="w-full text-left px-4 py-2 text-xs font-sans text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    User Profile
                  </button>
                  <button 
                    onClick={() => setActiveTab('orders')}
                    className="w-full text-left px-4 py-2 text-xs font-sans text-cyan-300 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-between"
                  >
                    <span>My Orders & Tracking</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">LIVE</span>
                  </button>
                  {user.role === 'ADMIN' && (
                    <button 
                      onClick={() => setActiveTab('admin')}
                      className="w-full text-left px-4 py-2 text-xs font-sans text-cyan-400 hover:bg-white/10 font-bold"
                    >
                      Admin Dashboard
                    </button>
                  )}
                  <button 
                    onClick={logout}
                    className="w-full text-left px-4 py-2 text-xs font-sans text-rose-400 hover:bg-rose-500/20 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan uppercase tracking-wider transition-all"
              >
                Sign In
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
}
