import React, { useState } from 'react';
import { Cpu, Sparkles, Zap, ArrowRight, CheckCircle2, ShieldCheck, Flame, ShoppingCart } from 'lucide-react';
import ProductCard from '../products/ProductCard';
import { useCart } from '../../context/CartContext';
import { useBuilder } from '../../context/BuilderContext';

export default function HomePage({ setActiveTab, products, onToggleCompare, comparedProducts }) {
  const { addCustomBuildToCart } = useCart();
  const { loadPresetBuild } = useBuilder();

  const [formSent, setFormSent] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setFormSent(true);
    setTimeout(() => setFormSent(false), 4000);
  };

  return (
    <div className="w-full bg-[#090d16] text-[#f3f4f6] font-sans">
      
      {/* SECTION 1: HERO BANNER */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-[#090d16]">
        
        {/* Background Image with Cyber Dark Overlay & Glow Gradients */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600&auto=format&fit=crop"
            alt="Hardware Server Room Background"
            className="w-full h-full object-cover opacity-20 filter brightness-75 contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/80 to-transparent" />
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20 pb-16">
          
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-6 shadow-glow">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
            <span>AI-Driven Custom Hardware Marketplace</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white leading-tight">
            POWER IN EVERY<br />
            <span className="bg-gradient-to-r from-blue-500 via-cyan-400 to-cyan-300 bg-clip-text text-transparent drop-shadow-sm">
              LINE OF CODE
            </span>
          </h1>

          <p className="mt-6 text-xs sm:text-sm text-slate-300 max-w-xl mx-auto tracking-wide leading-relaxed font-sans">
            We build tools that crush downtime and unleash performance. AI-verified custom hardware for engineers, creators & gamers.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setActiveTab('consultation')}
              className="px-7 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 hover:from-blue-500 hover:to-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4 text-slate-950 animate-pulse" />
              <span>Build Your Perfect PC</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab('pre-builts')}
              className="px-6 py-4 rounded-2xl bg-slate-900/90 border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 font-bold text-xs uppercase tracking-wider transition-all shadow-glow"
            >
              Browse Pre-Built PCs
            </button>
            <button
              onClick={() => setActiveTab('builder')}
              className="px-6 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all"
            >
              Custom PC Builder
            </button>
          </div>

        </div>
      </section>

      {/* SECTION 2: HARDWARE DOMINATES */}
      <section className="w-full bg-[#111827] text-white py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Image Showcase */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden glass-panel-glow p-2 border border-cyan-500/30">
                <img
                  src="https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&auto=format&fit=crop"
                  alt="High Performance Hardware Dock"
                  className="w-full h-80 sm:h-96 object-cover rounded-2xl"
                />
              </div>
              <div className="mt-4 flex items-center justify-between font-mono text-xs text-white">
                <p className="font-bold text-sm">RTX 5080 Extreme Workstation Dock</p>
                <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 font-bold border border-cyan-500/30">₹1,19,999.00</span>
              </div>
            </div>

            {/* Right Text & CTA */}
            <div className="lg:col-span-6 space-y-6">
              <span className="px-3 py-1 rounded-full bg-blue-500/20 text-cyan-300 font-extrabold text-[10px] uppercase tracking-wider border border-blue-500/30">
                FLAGSHIP PERFORMANCE
              </span>

              <h2 className="text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white leading-tight">
                HARDWARE THAT DOMINATES
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
                Grab elite-grade devices engineered for speed, durability, and total control. Powered by real-time AI compatibility validation.
              </p>

              <div>
                <button
                  onClick={() => setActiveTab('products')}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all"
                >
                  Shop Now
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* SECTION 3: SERVICES & HARDWARE SHOWCASE */}
      <section className="w-full bg-[#090d16] text-white py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-white uppercase tracking-tight">ENGINEERED SERVICES</h2>
            <p className="text-xs text-slate-400 mt-2">On-site assembly, custom workstation architecture, and telemetry optimization.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {[
              {
                title: "On-Site Hardware Support",
                price: "₹249.00",
                img: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop"
              },
              {
                title: "Custom AI Workstation Build",
                price: "₹1,89,999.00",
                img: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&auto=format&fit=crop"
              },
              {
                title: "Server Rack Alignment",
                price: "₹199.00",
                img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=500&auto=format&fit=crop"
              }
            ].map((service, idx) => (
              <div key={idx} className="group cursor-pointer" onClick={() => setActiveTab('builder')}>
                <div className="rounded-2xl overflow-hidden glass-card h-80 mb-4 border border-white/10 group-hover:border-cyan-500/50 transition-all duration-300">
                  <img
                    src={service.img}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-90 group-hover:brightness-100"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">{service.title}</h4>
                  <span className="font-mono text-xs font-bold text-cyan-400">{service.price}</span>
                </div>
              </div>
            ))}

          </div>

        </div>
      </section>

      {/* SECTION 4: INNOVATION BANNER */}
      <section className="w-full bg-[#111827] text-white py-24 px-4 sm:px-6 lg:px-8 border-t border-b border-white/10">
        <div className="max-w-7xl mx-auto">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
            
            <div className="lg:col-span-6">
              <h2 className="text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white leading-tight">
                BUILT FOR<br />
                <span className="text-cyan-400">RELENTLESS</span><br />
                INNOVATORS
              </h2>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs text-slate-300 leading-relaxed">
              <div>
                <p>
                  We are a collective of developers, engineers, and strategists obsessed with speed and reliability.
                </p>
              </div>
              <div>
                <p>
                  From startups to enterprises, we deploy hardware solutions that crush limitations and unlock scale.{' '}
                  <button onClick={() => setActiveTab('ai-advisor')} className="text-cyan-300 font-bold hover:underline">
                    Learn More →
                  </button>
                </p>
              </div>
            </div>

          </div>

          {/* Collaborative Hardware Photo Banner */}
          <div className="rounded-3xl overflow-hidden h-72 sm:h-96 shadow-2xl border border-cyan-500/30 relative glass-panel-glow">
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1600&auto=format&fit=crop"
              alt="Engineers Collaborating"
              className="w-full h-full object-cover filter contrast-110 brightness-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent" />
          </div>

        </div>
      </section>

      {/* SECTION 5: GALLERY & CONNECT */}
      <section className="w-full bg-[#090d16] text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                OUR MOST POPULAR BUILDS
              </h2>
              <p className="text-xs text-slate-400 mt-1">Verified custom rigs engineered for maximum benchmark performance.</p>
            </div>

            <button
              onClick={() => setActiveTab('ai-advisor')}
              className="px-5 py-2.5 rounded-xl bg-slate-900/80 border border-cyan-500/40 text-cyan-300 font-bold text-xs uppercase tracking-wider hover:border-cyan-400 transition-all whitespace-nowrap"
            >
              Connect With Advisor
            </button>
          </div>

          {/* 4 Photo Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=500&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500&auto=format&fit=crop"
            ].map((img, i) => (
              <div key={i} className="rounded-2xl overflow-hidden h-64 glass-card border border-white/10 group">
                <img src={img} alt="Build preview" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-90 group-hover:brightness-100" />
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* SECTION 6: CONTACT & FORM */}
      <section className="w-full bg-[#111827] text-white py-24 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Left Prompt */}
            <div className="lg:col-span-5 space-y-6">
              <h2 className="text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white leading-tight">
                READY TO<br /><span className="text-cyan-400">DOMINATE?</span>
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 max-w-sm leading-relaxed">
                Send a brief. We'll craft a custom AI hardware plan within 24 hours.
              </p>
            </div>

            {/* Right Input Form */}
            <div className="lg:col-span-7">
              {formSent ? (
                <div className="p-8 rounded-3xl glass-panel-glow border border-cyan-500/50 text-center font-sans space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-cyan-400 mx-auto animate-bounce" />
                  <h3 className="text-lg font-bold text-white">Brief Received!</h3>
                  <p className="text-xs text-slate-300">Our hardware architects will deliver your custom PC build plan shortly.</p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-6">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-2 font-medium">First Name (required)</label>
                      <input
                        type="text"
                        required
                        className="glass-input w-full px-4 py-3 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-2 font-medium">Last Name (required)</label>
                      <input
                        type="text"
                        required
                        className="glass-input w-full px-4 py-3 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-2 font-medium">Phone</label>
                    <input
                      type="tel"
                      className="glass-input w-full px-4 py-3 rounded-xl text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-2 font-medium">Email (required)</label>
                    <input
                      type="email"
                      required
                      className="glass-input w-full px-4 py-3 rounded-xl text-xs"
                    />
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all"
                    >
                      Send Brief
                    </button>
                  </div>

                </form>
              )}
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}
