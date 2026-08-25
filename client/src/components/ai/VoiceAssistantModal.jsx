import React, { useState } from 'react';
import { Mic, MicOff, X, Sparkles, Volume2, ArrowRight, ShieldCheck, CheckCircle2, Zap, AlertTriangle, Boxes } from 'lucide-react';
import { useAI } from '../../context/AIContext';
import { useBuilder } from '../../context/BuilderContext';

export default function VoiceAssistantModal({ setActiveTab }) {
  const { 
    isVoiceModalOpen, 
    setIsVoiceModalOpen, 
    isListening, 
    voiceQuery, 
    setVoiceQuery, 
    aiResponseText, 
    activeRecommendation, 
    isGenerating, 
    startListening, 
    speakText, 
    processQuery 
  } = useAI();

  const { loadPresetBuild } = useBuilder();
  const [textInput, setTextInput] = useState('');

  if (!isVoiceModalOpen) return null;

  const handleSendText = (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    processQuery(textInput);
    setTextInput('');
  };

  const handleQuickPrompt = (promptText) => {
    setVoiceQuery(promptText);
    processQuery(promptText);
  };

  const handleApplyBuildToBuilder = () => {
    if (activeRecommendation && activeRecommendation.components) {
      loadPresetBuild(activeRecommendation.components);
      setIsVoiceModalOpen(false);
      setActiveTab('builder');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#090d16] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto scrollbar-thin">
        
        {/* Glow backdrop */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <button
          onClick={() => setIsVoiceModalOpen(false)}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-indigo-600 text-white font-extrabold shadow-glow">
            <Sparkles className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white flex items-center space-x-2">
              <span>Smart PC Hardware AI Assistant</span>
              <span className="px-2 py-0.5 text-[9px] font-black rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">
                STORE COMPATIBLE
              </span>
            </h3>
            <p className="text-xs text-slate-300 font-medium">Ask hardware questions, compatibility checks, or speak your PC build requirements</p>
          </div>
        </div>

        {/* Mic Visualizer / Controller */}
        <div className="flex flex-col items-center justify-center p-6 rounded-2xl glass-panel border border-white/10 mb-6 relative overflow-hidden">
          {/* Animated Waveform Rings */}
          {isListening && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-32 h-32 rounded-full border border-cyan-400/40 animate-ping"></div>
              <div className="w-48 h-48 rounded-full border border-blue-400/20 animate-ping delay-200"></div>
            </div>
          )}

          <button
            onClick={startListening}
            className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-2xl ${
              isListening
                ? 'bg-rose-500 text-white shadow-rose-500/50 scale-110'
                : 'bg-gradient-to-tr from-blue-600 via-cyan-500 to-cyan-400 text-white shadow-glow hover:scale-105'
            }`}
          >
            {isListening ? <MicOff className="w-8 h-8 animate-pulse" /> : <Mic className="w-8 h-8" />}
          </button>

          <p className="mt-4 text-xs font-bold text-slate-200 text-center">
            {isListening ? "Listening... Speak now!" : voiceQuery || "Click the microphone button to start speaking"}
          </p>
        </div>

        {/* Text Input Fallback */}
        <form onSubmit={handleSendText} className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Ask e.g. 'Build me a ₹70,000 gaming PC' or 'Is 8GB RAM enough for gaming?'"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl glass-input text-xs"
          />
          <button
            type="submit"
            disabled={isGenerating}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-xs transition-all shadow-glow hover:shadow-glow-cyan"
          >
            {isGenerating ? 'Thinking...' : 'Ask AI'}
          </button>
        </form>

        {/* Quick Sample Voice Commands */}
        <div className="mb-6">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono">Sample Questions & Prompts</p>
          <div className="flex flex-wrap gap-2">
            {[
              "Build me a gaming PC under ₹70,000",
              "AMD gaming PC under ₹80,000",
              "Is 8GB RAM enough for my selected build?",
              "Can I use this GPU with my motherboard?",
              "Which available GPU is best for my budget?"
            ].map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickPrompt(prompt)}
                className="px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-[11px] text-slate-300 border border-white/10 hover:border-cyan-500/50 transition-all flex items-center space-x-1.5"
              >
                <Zap className="w-3 h-3 text-cyan-400" />
                <span>"{prompt}"</span>
              </button>
            ))}
          </div>
        </div>

        {/* AI Response Display */}
        {aiResponseText && (
          <div className="p-5 rounded-2xl bg-slate-900/95 border border-cyan-500/30 space-y-4 animate-fadeIn shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-400 flex items-center space-x-1.5">
                <Volume2 className="w-4 h-4 cursor-pointer" onClick={() => speakText(aiResponseText)} />
                <span>AI Hardware Advisor Reply</span>
              </span>
              {activeRecommendation && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                  {activeRecommendation.buildName}
                </span>
              )}
            </div>

            <p className="text-xs text-white leading-relaxed font-medium whitespace-pre-wrap">{aiResponseText}</p>

            {activeRecommendation && (
              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Total System Price:</span>
                  <span className="font-bold text-white text-sm">₹{activeRecommendation.totalPrice?.toLocaleString('en-IN')}</span>
                </div>

                {activeRecommendation.stockSummary && (
                  <p className="text-[11px] text-slate-300 flex items-center gap-1.5">
                    <Boxes className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{activeRecommendation.stockSummary}</span>
                  </p>
                )}

                <div className="flex items-center justify-end">
                  <button
                    onClick={handleApplyBuildToBuilder}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-xs transition-all flex items-center space-x-1.5 shadow-glow hover:shadow-glow-cyan"
                  >
                    <span>Load in PC Builder</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
