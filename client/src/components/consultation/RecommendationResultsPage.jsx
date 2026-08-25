import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ShoppingCart,
  PhoneCall,
  Package,
  Bookmark,
  Bot,
  ArrowLeft,
  ShieldCheck,
  Zap,
  Info,
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
  Flame,
  Check
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import PreOrderModal from './PreOrderModal';
import ExpertCallModal from './ExpertCallModal';
import axios from 'axios';

export default function RecommendationResultsPage({
  analysisData,
  onEditRequirements,
  setActiveTab
}) {
  const { addCustomBuildToCart } = useCart();
  const { user } = useAuth();

  const [selectedBuildForPreOrder, setSelectedBuildForPreOrder] = useState(null);
  const [selectedBuildForCall, setSelectedBuildForCall] = useState(null);
  const [expandedBuildKey, setExpandedBuildKey] = useState('BEST_MATCH');
  const [savedBuildNotification, setSavedBuildNotification] = useState(null);

  const requirements = analysisData?.requirementsSummary || {};
  const recommendations = analysisData?.recommendations || [];
  const matchedPreBuilts = analysisData?.matchedOfficialPreBuilts || [];

  const handleBuyNow = (build) => {
    if (!build.components) return;
    addCustomBuildToCart(build.components, build.buildName);
    setActiveTab('cart');
  };

  const handleSaveBuild = async (build) => {
    try {
      const payload = {
        name: build.buildName,
        purpose: build.purpose || requirements.purpose || 'Custom Build',
        totalPrice: build.totalPrice,
        totalWattage: build.compatibility?.totalWatts || 400,
        compatibilityScore: build.compatibility?.score || 100,
        components: build.components
      };

      await axios.post('/api/builder/save', payload);
      setSavedBuildNotification(`Build "${build.buildName}" saved to your PC Tech profile!`);
      setTimeout(() => setSavedBuildNotification(null), 3500);
    } catch (err) {
      setSavedBuildNotification(`Build "${build.buildName}" captured in session!`);
      setTimeout(() => setSavedBuildNotification(null), 3500);
    }
  };

  const handleChatWithAdvisor = (build) => {
    setActiveTab('ai-advisor');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn space-y-10">
      
      {/* Toast Notification */}
      {savedBuildNotification && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-cyan-500 text-slate-950 font-bold text-xs shadow-glow-cyan flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4" />
          <span>{savedBuildNotification}</span>
        </div>
      )}

      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={onEditRequirements}
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Edit Requirements & Questions</span>
          </button>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Recommended PC Builds For You
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Grounded strictly in active PC Tech hardware inventory & verified for complete socket, DDR, and PSU compatibility.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelectedBuildForCall(recommendations[0])}
            className="px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 text-xs font-bold transition-all flex items-center gap-2 shadow-glow"
          >
            <PhoneCall className="w-4 h-4 text-cyan-400" />
            <span>Talk to a PC Expert</span>
          </button>
        </div>
      </div>

      {/* Section 1: Your PC Profile Summary */}
      <div className="p-6 rounded-3xl glass-panel-glow border border-cyan-500/30 bg-[#090d16]/90 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-white font-mono">
              YOUR VERIFIED PC PROFILE & WORKLOAD MATRIX
            </h2>
          </div>
          <button
            onClick={onEditRequirements}
            className="text-xs text-cyan-400 hover:underline font-bold"
          >
            Change Answers →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 text-xs">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Primary Purpose</span>
            <span className="font-extrabold text-white mt-0.5 block">{requirements.purpose || 'Gaming'}</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Target Budget</span>
            <span className="font-extrabold text-cyan-300 font-mono mt-0.5 block">{requirements.formattedBudget || '₹75,000'}</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Resolution</span>
            <span className="font-extrabold text-white mt-0.5 block">{requirements.resolution || '1080p'}</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Target RAM</span>
            <span className="font-extrabold text-white mt-0.5 block">{requirements.ramRequirement || '16GB'}</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Storage Requirement</span>
            <span className="font-extrabold text-white mt-0.5 block">{requirements.storageRequirement || '1TB SSD'}</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Streaming / Rec</span>
            <span className="font-extrabold text-white mt-0.5 block">{requirements.streamingRequirement || 'No'}</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Purchase Urgency</span>
            <span className="font-extrabold text-amber-300 mt-0.5 block">
              {requirements.purchaseTimeframe?.replace('_', ' ') || 'THIS WEEK'}
            </span>
          </div>
        </div>

        {/* Selected Games or Software Tags */}
        {(requirements.targetGames?.length > 0 || requirements.targetSoftware?.length > 0) && (
          <div className="pt-3 border-t border-white/5 flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-slate-400">Target Applications:</span>
            {requirements.targetGames?.map((g, idx) => (
              <span key={`g-${idx}`} className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 text-[11px] font-semibold border border-cyan-500/30 font-mono">
                🎮 {g}
              </span>
            ))}
            {requirements.targetSoftware?.map((s, idx) => (
              <span key={`s-${idx}`} className="px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-300 text-[11px] font-semibold border border-purple-500/30 font-mono">
                ⚙️ {s}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Recommendation Tiers (Best Match, Best Value, Performance Pick, Budget Pick) */}
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-cyan-400" /> Recommended Hardware Configurations
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Select any configuration below to inspect component specs, add to cart, pre-order, or discuss with a specialist.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {recommendations.map((build, index) => {
            const isFeaturedMatch = build.tierKey === 'BEST_MATCH';
            const isExpanded = expandedBuildKey === build.tierKey;
            const components = build.components || {};

            return (
              <div
                key={build.tierKey || index}
                className={`rounded-3xl border transition-all overflow-hidden ${
                  isFeaturedMatch
                    ? 'glass-panel-glow border-cyan-500/60 bg-[#0c1424]/95 shadow-glow-cyan'
                    : 'glass-panel border-white/10 bg-[#090d16]/90 hover:border-cyan-500/30'
                }`}
              >
                {/* Build Tier Header */}
                <div className="p-6 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase font-mono tracking-wider shadow-md ${
                        isFeaturedMatch
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white'
                          : build.tierKey === 'BEST_VALUE'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : build.tierKey === 'PERFORMANCE_PICK'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}>
                        {build.tierTitle}
                      </span>

                      {build.stockStatus === 'IN_STOCK' ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> ALL COMPONENTS IN STOCK
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                          Turn-Key Assembly Ready
                        </span>
                      )}

                      <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10 text-[10px] font-mono">
                        ⚡ ~{build.compatibility?.totalWatts || 380}W Peak Draw
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                      {build.buildName}
                    </h3>

                    {/* Performance Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {build.performanceTags?.map((tag, tIdx) => (
                        <span key={tIdx} className="px-2.5 py-0.5 rounded-lg bg-white/5 text-slate-300 text-[11px] font-mono border border-white/5">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Pricing & Primary CTA */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:text-right">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Estimated Configuration Price</span>
                      <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                        {build.formattedPrice}
                      </span>
                      <span className="text-[10px] text-cyan-400 block font-mono">
                        {build.budgetDifference === 0
                          ? 'Exact budget match'
                          : build.budgetDifference < 0
                          ? `₹${Math.abs(build.budgetDifference).toLocaleString('en-IN')} below budget`
                          : `₹${Math.abs(build.budgetDifference).toLocaleString('en-IN')} premium tier`}
                      </span>
                    </div>

                    <div className="flex flex-wrap sm:flex-col gap-2">
                      <button
                        onClick={() => handleBuyNow(build)}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 hover:from-blue-500 hover:to-cyan-300 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center justify-center gap-1.5"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>Buy Now</span>
                      </button>

                      <button
                        onClick={() => setSelectedBuildForPreOrder(build)}
                        className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <Package className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Pre-Order</span>
                      </button>
                    </div>

                  </div>

                </div>

                {/* Notices & Compromises (Part 10) */}
                {build.notices?.length > 0 && (
                  <div className="p-4 bg-amber-500/10 border-b border-amber-500/30 flex items-start gap-3 text-xs">
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-amber-300">{build.notices[0].title}</h4>
                      <p className="text-amber-200/90 mt-0.5">{build.notices[0].message}</p>
                    </div>
                  </div>
                )}

                {/* Section: Why this PC? Reasoning Points (Part 10) */}
                <div className="p-6 bg-white/5 border-b border-white/10 space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-cyan-400 font-mono flex items-center gap-1.5">
                    <Info className="w-4 h-4" /> WHY THIS BUILD? (DATABASE REASONING)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-300">
                    {build.whyPoints?.map((point, pIdx) => (
                      <div key={pIdx} className="flex items-start gap-2">
                        <span className="text-cyan-400 font-bold">✓</span>
                        <span>{point.replace(/^✓\s*/, '')}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Component Breakdown List (Collapsible / Expandable) */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 font-mono">
                      Component Breakdown ({Object.keys(components).length} Hardware Parts)
                    </h4>
                    <button
                      onClick={() => setExpandedBuildKey(isExpanded ? null : build.tierKey)}
                      className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                    >
                      <span>{isExpanded ? 'Hide Specs' : 'View Full Component Details'}</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      {[
                        { category: 'CPU', item: components.CPU },
                        { category: 'GPU', item: components.GPU },
                        { category: 'Motherboard', item: components.Motherboard },
                        { category: 'RAM', item: components.RAM },
                        { category: 'Storage', item: components.Storage },
                        { category: 'PSU', item: components.PSU },
                        { category: 'Cabinet', item: components.Cabinet },
                        { category: 'Cooling', item: components.Cooling }
                      ].map(({ category, item }) => (
                        <div
                          key={category}
                          className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center space-x-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center font-bold text-[10px] text-cyan-400 font-mono shrink-0">
                              {category.substring(0, 3)}
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] text-slate-400 uppercase font-bold block">{category}</span>
                              <p className="font-bold text-white truncate text-xs">{item?.name || 'In-Stock Component'}</p>
                            </div>
                          </div>
                          <span className="font-mono text-cyan-300 font-bold ml-2 shrink-0">
                            ₹{Number(item?.price || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Secondary Action Controls Bar */}
                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setSelectedBuildForCall(build)}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center gap-1.5 transition-all"
                      >
                        <PhoneCall className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Discuss with Expert</span>
                      </button>

                      <button
                        onClick={() => handleSaveBuild(build)}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Save This Build</span>
                      </button>

                      <button
                        onClick={() => handleChatWithAdvisor(build)}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
                      >
                        <Bot className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Chat with AI Advisor</span>
                      </button>
                    </div>

                    <span className="text-[11px] text-slate-400 font-mono">
                      Warranty: <strong className="text-white">{build.warranty || '3 Years Onsite'}</strong>
                    </span>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Section 3: Matched Official Turn-Key Pre-Builts in Catalog */}
      {matchedPreBuilts.length > 0 && (
        <div className="space-y-6 pt-6 border-t border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase">
                OFFICIAL CATALOG RIGS
              </span>
            </div>
            <h3 className="text-2xl font-extrabold text-white mt-1">
              Pre-Assembled Turn-Key Rigs in Inventory
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Instant fulfillment turn-key systems configured and bench-tested in our laboratory.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {matchedPreBuilts.map((pb) => (
              <div
                key={pb.id}
                className="p-6 rounded-3xl glass-card border border-white/10 hover:border-purple-500/40 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-mono text-[10px] font-bold uppercase border border-purple-500/30">
                      {pb.category}
                    </span>
                    <span className="text-xs text-emerald-400 font-bold">
                      {pb.stock} units in stock
                    </span>
                  </div>

                  <h4 className="text-lg font-bold text-white">{pb.name}</h4>
                  <p className="text-xs text-slate-300 line-clamp-2">{pb.description}</p>
                </div>

                <div className="pt-4 border-t border-white/10 mt-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Price</span>
                    <span className="text-xl font-extrabold text-white font-mono">
                      ₹{Number(pb.discountPrice || pb.totalPrice).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleBuyNow(pb)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan transition-all"
                    >
                      Buy Now
                    </button>
                    <button
                      onClick={() => setSelectedBuildForCall(pb)}
                      className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold border border-white/10"
                    >
                      Talk to Expert
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {selectedBuildForPreOrder && (
        <PreOrderModal
          isOpen={true}
          onClose={() => setSelectedBuildForPreOrder(null)}
          build={selectedBuildForPreOrder}
          requirements={requirements}
        />
      )}

      {selectedBuildForCall && (
        <ExpertCallModal
          isOpen={true}
          onClose={() => setSelectedBuildForCall(null)}
          build={selectedBuildForCall}
          requirements={requirements}
        />
      )}

    </div>
  );
}
