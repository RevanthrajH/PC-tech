import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Layers,
  HardDrive,
  Tv,
  HelpCircle,
  Zap,
  Boxes,
  Info,
  MessageSquare,
  Sliders,
  Send,
  RefreshCw,
  Clock,
  RotateCcw
} from 'lucide-react';
import axios from 'axios';
import { useAI } from '../../context/AIContext';
import { useBuilder } from '../../context/BuilderContext';

const purposeList = [
  'Gaming',
  'Student',
  'Education',
  'Office/Business',
  'Programming',
  'Video Editing',
  '3D/Blender',
  'AI/ML',
  'Streaming',
  'General Use'
];

const quickChatSuggestions = [
  "Is 8GB RAM enough for gaming?",
  "Can I get a better GPU for another ₹5,000?",
  "Why did you choose this motherboard?",
  "Build me the best PC under ₹1 lakh.",
  "I want a gaming PC under ₹70,000 with AMD CPU and 8GB RAM.",
  "Which GPU in stock is best for 1440p gaming?"
];

export default function AIAdvisorPage({ setActiveTab }) {
  const { generateBuildRecommendation, isGenerating } = useAI();
  const { loadPresetBuild } = useBuilder();

  // Mode: 'configurator' | 'chat'
  const [viewMode, setViewMode] = useState('configurator');

  // Configurator Form State
  const [budget, setBudget] = useState(75000);
  const [purpose, setPurpose] = useState('Gaming');
  const [cpuBrand, setCpuBrand] = useState('No preference');
  const [gpuBrand, setGpuBrand] = useState('No preference');
  const [targetGame, setTargetGame] = useState('GTA 6');
  const [ramReq, setRamReq] = useState('16GB');
  const [storageReq, setStorageReq] = useState('1TB');
  const [resolution, setResolution] = useState('1080p');
  const [existingComponents, setExistingComponents] = useState('');

  // Result State
  const [recommendation, setRecommendation] = useState(null);

  // Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome',
      sender: 'AI',
      text: '👋 Hello! I am your **Database-Grounded Hardware Advisor**. Every recommendation, price, stock status, and compatibility check is sourced directly from the active PC Tech inventory. Ask me any hardware question or request a custom build configuration below!',
      recommendation: null,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const handleGenerate = async () => {
    const res = await generateBuildRecommendation({
      budget,
      purpose,
      cpuBrandPreference: cpuBrand,
      gpuBrandPreference: gpuBrand,
      targetGame,
      ramRequirement: ramReq === 'No preference' ? null : ramReq,
      storageRequirement: storageReq === 'No preference' ? null : storageReq,
      resolution,
      existingComponents: existingComponents.trim() ? existingComponents : null
    });
    if (res) setRecommendation(res);
  };

  const handleSendChat = async (promptQuery) => {
    const query = promptQuery || chatInput;
    if (!query.trim()) return;

    const userMsg = {
      id: `u_${Date.now()}`,
      sender: 'USER',
      text: query,
      recommendation: null,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!promptQuery) setChatInput('');
    setIsChatLoading(true);

    try {
      const res = await axios.post('/api/ai/query', { query });
      const { aiReply, recommendation: queryRec } = res.data;

      const aiMsg = {
        id: `ai_${Date.now()}`,
        sender: 'AI',
        text: aiReply || 'Hardware analysis complete based on current database inventory.',
        recommendation: queryRec || null,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages((prev) => [...prev, aiMsg]);
      if (queryRec) {
        setRecommendation(queryRec);
      }
    } catch (err) {
      console.error('Chat error:', err);
      const errMsg = {
        id: `err_${Date.now()}`,
        sender: 'AI',
        text: "I don't have enough information in the PC Tech database to answer that accurately.",
        recommendation: null,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleApplyToBuilder = (recToApply) => {
    const targetRec = recToApply || recommendation;
    if (targetRec && targetRec.components) {
      loadPresetBuild(targetRec.components);
      setActiveTab('builder');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn space-y-8 font-sans">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold mb-3 shadow-glow">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
          <span>DATABASE-GROUNDED HARDWARE ADVISOR</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Smart Hardware Advisor</h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-2 font-medium">
          Grounded directly in our real PostgreSQL inventory. Check live stock, exact compatibility, and budget-optimized configurations with zero hallucinations.
        </p>

        {/* View Mode Toggle Switcher */}
        <div className="flex items-center justify-center space-x-2 mt-6">
          <button
            onClick={() => setViewMode('configurator')}
            className={`px-5 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center space-x-2 ${
              viewMode === 'configurator'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                : 'bg-slate-900/90 text-slate-400 hover:text-white border border-white/10'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Interactive Build Configurator</span>
          </button>

          <button
            onClick={() => setViewMode('chat')}
            className={`px-5 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center space-x-2 ${
              viewMode === 'chat'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                : 'bg-slate-900/90 text-slate-400 hover:text-white border border-white/10'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Natural-Language Advisor Chat</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: INTERACTIVE BUILD CONFIGURATOR */}
      {viewMode === 'configurator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Form Panel */}
          <div className="lg:col-span-5 glass-panel-glow rounded-3xl p-6 border border-cyan-500/30 space-y-5 shadow-2xl">
            
            {/* Budget */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-extrabold text-white">Target Budget</label>
                <span className="text-sm font-black font-mono text-cyan-400">₹{budget.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min={30000}
                max={350000}
                step={5000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                <span>₹30,000</span>
                <span>₹75,000</span>
                <span>₹1.5 Lakh</span>
                <span>₹3.5 Lakh+</span>
              </div>
            </div>

            {/* Primary Purpose */}
            <div>
              <label className="block text-xs font-extrabold text-white mb-2">Primary Purpose</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {purposeList.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPurpose(p)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all truncate ${
                      purpose === p
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white border-cyan-400 shadow-glow-cyan'
                        : 'bg-slate-900/90 text-slate-300 border-white/10 hover:border-cyan-500/40'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* CPU & GPU Preferences */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">CPU Brand</label>
                <select
                  value={cpuBrand}
                  onChange={(e) => setCpuBrand(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                >
                  <option value="No preference">Any (Best Value)</option>
                  <option value="AMD">AMD Ryzen</option>
                  <option value="Intel">Intel Core</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">GPU Brand</label>
                <select
                  value={gpuBrand}
                  onChange={(e) => setGpuBrand(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                >
                  <option value="No preference">Any (Best Value)</option>
                  <option value="NVIDIA">NVIDIA GeForce</option>
                  <option value="AMD">AMD Radeon</option>
                </select>
              </div>
            </div>

            {/* RAM & Storage */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Memory (RAM)</label>
                <select
                  value={ramReq}
                  onChange={(e) => setRamReq(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                >
                  <option value="8GB">8GB RAM</option>
                  <option value="16GB">16GB RAM (Recommended)</option>
                  <option value="32GB">32GB RAM</option>
                  <option value="64GB">64GB RAM</option>
                  <option value="No preference">Auto-Select Optimal</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Storage</label>
                <select
                  value={storageReq}
                  onChange={(e) => setStorageReq(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                >
                  <option value="512GB">512GB NVMe SSD</option>
                  <option value="1TB">1TB NVMe SSD</option>
                  <option value="2TB">2TB NVMe SSD</option>
                  <option value="4TB">4TB NVMe SSD</option>
                  <option value="No preference">Auto-Select Optimal</option>
                </select>
              </div>
            </div>

            {/* Resolution & Target Game */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Resolution Target</label>
                <select
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                >
                  <option value="1080p">1080p Full HD</option>
                  <option value="1440p">1440p 2K QHD</option>
                  <option value="4K">4K Ultra HD</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Target Game / App</label>
                <select
                  value={targetGame}
                  onChange={(e) => setTargetGame(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                >
                  <option value="GTA 6">GTA 6</option>
                  <option value="Cyberpunk 2077">Cyberpunk 2077</option>
                  <option value="Valorant">Valorant (Competitive)</option>
                  <option value="Call of Duty Warzone">Call of Duty Warzone</option>
                </select>
              </div>
            </div>

            {/* Existing Components (Upgrades) */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Existing Components (Optional Upgrade)</label>
              <input
                type="text"
                placeholder="e.g. Keeping my existing 650W PSU or SATA SSD"
                value={existingComponents}
                onChange={(e) => setExistingComponents(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs placeholder:text-slate-500"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>{isGenerating ? 'Synthesizing Build from Database...' : 'Generate AI PC Build'}</span>
            </button>
          </div>

          {/* Right Output Panel */}
          <div className="lg:col-span-7 space-y-6">
            {recommendation ? (
              <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 border border-cyan-500/30 space-y-6 animate-fadeIn shadow-2xl">
                
                {/* Build Title & Financials */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">
                        DATABASE-GROUNDED BUILD
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded text-[10px] font-bold font-mono border ${
                          recommendation.compatibility === 'PASS'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        COMPATIBILITY: {recommendation.compatibility} ({recommendation.compatibilityScore}/100)
                      </span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-white">{recommendation.buildName}</h2>
                  </div>

                  <div className="text-right sm:border-l sm:border-white/10 sm:pl-4">
                    <span className="text-[10px] text-slate-400 uppercase font-bold font-mono block">Estimated Total</span>
                    <p className="text-2xl font-black text-cyan-400 font-mono">
                      {recommendation.formattedTotalPrice}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      Remaining Budget: <b className="text-emerald-400">{recommendation.formattedRemainingBudget}</b>
                    </p>
                  </div>
                </div>

                {/* Stock Availability Alert */}
                <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 flex items-start gap-3">
                  <Boxes className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-white">Live Store Inventory Status</p>
                    <p className="text-[11px] text-slate-300 mt-0.5">{recommendation.stockSummary}</p>
                  </div>
                </div>

                {/* Stock Substitutions if any */}
                {recommendation.stockSubstitutions && recommendation.stockSubstitutions.length > 0 && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                    <span className="text-[10px] font-black uppercase text-amber-300 font-mono">
                      STOCK-AWARE SUBSTITUTION ALERT
                    </span>
                    {recommendation.stockSubstitutions.map((sub, i) => (
                      <p key={i} className="text-xs text-amber-200 font-medium">
                        🔄 <strong>{typeof sub === 'object' ? sub.message : sub}</strong>
                      </p>
                    ))}
                  </div>
                )}

                {/* Warnings / Weak Components / Smart RAM Recommendations */}
                {recommendation.warnings && recommendation.warnings.length > 0 && (
                  <div className="space-y-2">
                    {recommendation.warnings.map((w, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 flex items-start gap-2.5">
                        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-slate-200 leading-relaxed font-medium">{w}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Database Components List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 font-mono">
                    Actual PostgreSQL Database Components
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {Object.entries(recommendation.components || {}).map(([category, item]) => {
                      if (!item) return null;
                      return (
                        <div key={category} className="p-3 rounded-2xl bg-slate-900/90 border border-white/10 flex items-center space-x-3 hover:border-cyan-500/30 transition-all">
                          <img src={item.image} alt={item.name} className="w-12 h-12 object-contain bg-slate-950 rounded-lg p-1 border border-white/10" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-black text-cyan-400 uppercase font-mono">{category}</span>
                              <span className={`text-[9px] font-bold font-mono ${item.stock > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-white truncate">{item.name}</p>
                            <p className="text-[10px] text-slate-300 font-mono">₹{Number(item.price).toLocaleString('en-IN')}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Why This Build? Explanations */}
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 space-y-2">
                  <h4 className="text-xs font-extrabold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" /> Why this configuration?
                  </h4>
                  <div className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                    {Object.entries(recommendation.whyThisBuild || {}).map(([cat, exp]) => (
                      <p key={cat}>
                        <strong className="text-cyan-300 font-mono">{cat}</strong>: {exp}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Alternative Build Option */}
                {recommendation.alternativeBuild && (
                  <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 space-y-2">
                    <span className="text-[10px] font-black uppercase text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded border border-purple-500/30 font-mono">
                      ALTERNATIVE IN-STOCK BUILD OPTION
                    </span>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white">{recommendation.alternativeBuild.buildName}</p>
                        <p className="text-[11px] text-slate-400">{recommendation.alternativeBuild.keyChange}</p>
                      </div>
                      <span className="text-sm font-bold font-mono text-purple-300">
                        ₹{Number(recommendation.alternativeBuild.totalPrice || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                )}

                {/* Action Button */}
                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 font-mono">Estimated Total: </span>
                    <span className="text-xl font-black text-white font-mono">
                      {recommendation.formattedTotalPrice}
                    </span>
                  </div>
                  <button
                    onClick={() => handleApplyToBuilder(recommendation)}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center space-x-2"
                  >
                    <span>Load into PC Builder</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="glass-panel rounded-3xl p-12 border border-white/10 text-center flex flex-col items-center justify-center min-h-[440px]">
                <Sparkles className="w-12 h-12 text-cyan-400 mb-4 animate-pulse" />
                <h3 className="text-lg font-bold text-white">Ready for Hardware Generation</h3>
                <p className="text-xs text-slate-300 max-w-sm mt-1 leading-relaxed">
                  Configure your budget and hardware preferences on the left, then click <b>"Generate AI PC Build"</b> to synthesize a compatible configuration from active store stock.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: DATABASE-GROUNDED ADVISOR CHAT */}
      {viewMode === 'chat' && (
        <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 border border-cyan-500/30 space-y-6 shadow-2xl max-w-4xl mx-auto">
          
          {/* Quick Questions Chips */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold font-mono text-cyan-300 uppercase tracking-wider block">
              Suggested Questions (Grounded in Database):
            </span>
            <div className="flex flex-wrap gap-2">
              {quickChatSuggestions.map((sugg, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSendChat(sugg)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-cyan-500/20 text-slate-300 hover:text-white border border-white/10 text-xs transition-all text-left"
                >
                  {sugg}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Messages Feed */}
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'USER' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-2xl p-4 rounded-2xl text-xs leading-relaxed space-y-2 ${
                    msg.sender === 'USER'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-br-none shadow-glow'
                      : 'bg-slate-900/90 text-slate-200 border border-white/10 rounded-bl-none shadow-lg'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* If response returned structured recommendation, display quick load button */}
                  {msg.recommendation && (
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-4">
                      <span className="font-mono font-bold text-cyan-300">
                        Total: {msg.recommendation.formattedTotalPrice}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleApplyToBuilder(msg.recommendation)}
                        className="px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold font-mono text-[10px] uppercase hover:bg-cyan-400 transition-all flex items-center space-x-1"
                      >
                        <span>Load Build</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-500 font-mono mt-1 px-1">{msg.time}</span>
              </div>
            ))}

            {isChatLoading && (
              <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono p-3 rounded-2xl bg-slate-900/80 w-fit">
                <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                <span>Querying PostgreSQL inventory & verifying compatibility...</span>
              </div>
            )}
          </div>

          {/* Chat Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="flex items-center gap-2 pt-2 border-t border-white/10"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask anything about PC Tech hardware, RAM requirements, GPU upgrade, or budget PC builds..."
              className="flex-1 px-4 py-3 rounded-xl glass-input text-xs text-white placeholder:text-slate-500 border-cyan-500/30"
            />
            <button
              type="submit"
              disabled={isChatLoading || !chatInput.trim()}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-600 to-cyan-500 text-white font-bold text-xs uppercase font-mono shadow-glow hover:shadow-glow-cyan transition-all flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>Ask</span>
            </button>
          </form>

        </div>
      )}

    </div>
  );
}

