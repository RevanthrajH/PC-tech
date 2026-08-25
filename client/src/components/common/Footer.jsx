import React from 'react';
import { Cpu, ShieldCheck, Truck, RefreshCcw, Headset, Lock, Heart } from 'lucide-react';

export default function Footer({ setActiveTab }) {
  return (
    <footer className="w-full bg-[#090d16] border-t border-white/10 pt-16 pb-12 text-slate-400 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Value Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-12 mb-12 border-b border-white/10">
          {[
            { icon: ShieldCheck, title: "100% Genuine Parts", desc: "Direct manufacturer warranty" },
            { icon: Truck, title: "Insured Express Delivery", desc: "Safe global transit" },
            { icon: RefreshCcw, title: "Compatibility Guarantee", desc: "AI-verified hardware matching" },
            { icon: Headset, title: "24/7 Expert Tech Support", desc: "Live chat & voice assistance" }
          ].map((item, idx) => (
            <div key={idx} className="flex items-start space-x-3.5 p-4 rounded-2xl glass-panel border border-white/10 hover:border-cyan-500/40 transition-all">
              <div className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600/30 to-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-glow">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white font-sans">{item.title}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12">
          
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-glow">
                <Cpu className="w-4 h-4" />
              </div>
              <span className="text-xl font-extrabold text-white uppercase tracking-tight">PC BUILDER AI</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
              The world's first AI-driven custom PC marketplace & hardware recommendation engine. Engineered for developers, gamers, and innovators.
            </p>
            <div className="mt-6 flex items-center space-x-3 text-[11px]">
              <div className="px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-cyan-500/30 flex items-center space-x-2 text-slate-300">
                <Lock className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-mono">256-bit SSL Encrypted</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-sans mb-4">Services</h4>
            <ul className="space-y-2.5 text-xs">
              <li><button onClick={() => setActiveTab('builder')} className="hover:text-cyan-400 transition-colors">PC Builder</button></li>
              <li><button onClick={() => setActiveTab('ai-advisor')} className="hover:text-cyan-400 transition-colors">AI Advisor</button></li>
              <li><button onClick={() => setActiveTab('products')} className="hover:text-cyan-400 transition-colors">Shop</button></li>
              <li><button onClick={() => setActiveTab('support')} className="hover:text-cyan-400 transition-colors">Contact</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-sans mb-4">Hardware</h4>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#" onClick={() => setActiveTab('products')} className="hover:text-cyan-400 transition-colors">Processors (CPUs)</a></li>
              <li><a href="#" onClick={() => setActiveTab('products')} className="hover:text-cyan-400 transition-colors">Graphics Cards (GPUs)</a></li>
              <li><a href="#" onClick={() => setActiveTab('products')} className="hover:text-cyan-400 transition-colors">Motherboards</a></li>
              <li><a href="#" onClick={() => setActiveTab('products')} className="hover:text-cyan-400 transition-colors">DDR5 Memory</a></li>
              <li><a href="#" onClick={() => setActiveTab('products')} className="hover:text-cyan-400 transition-colors">NVMe SSDs</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-sans mb-4">Top Brands</h4>
            <div className="flex flex-wrap gap-1.5">
              {['NVIDIA', 'AMD', 'Intel', 'ASUS', 'MSI', 'Gigabyte', 'Corsair', 'Samsung', 'NZXT', 'Razer'].map((b, i) => (
                <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-900/90 text-[10px] border border-white/10 text-slate-300 font-mono">
                  {b}
                </span>
              ))}
            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-white/10 text-center text-xs text-slate-400 flex flex-col md:flex-row items-center justify-between">
          <p>© 2026 PC Builder AI Inc. All rights reserved.</p>
          <p className="flex items-center space-x-1 mt-2 md:mt-0">
            <span>Power in every custom build</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 inline fill-rose-500" />
          </p>
        </div>

      </div>
    </footer>
  );
}
