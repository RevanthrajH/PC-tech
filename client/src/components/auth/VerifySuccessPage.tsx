import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

interface VerifySuccessPageProps {
  message?: string;
  onGoToLogin?: () => void;
}

export const VerifySuccessPage: React.FC<VerifySuccessPageProps> = ({
  message = 'Your email address has been successfully verified! You can now access all PC Tech features.',
  onGoToLogin
}) => {
  useEffect(() => {
    // Trigger celebratory confetti effect
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#059669', '#38bdf8']
      });
    } catch (e) {
      // Graceful fallback if confetti library not loaded
    }
  }, []);

  return (
    <div className="w-full max-w-lg mx-auto p-6 my-12">
      <div className="relative overflow-hidden backdrop-blur-xl bg-slate-900/80 border border-slate-800 rounded-3xl p-8 md:p-10 shadow-2xl shadow-emerald-950/30 text-center transition-all duration-300">
        
        {/* Glow Background Elements */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 right-0 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Animated Success Ring */}
        <div className="relative z-10 my-4 inline-flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl animate-pulse" />
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-500/30 via-teal-500/20 to-emerald-400/10 border-2 border-emerald-400/60 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/20 transform hover:scale-105 transition duration-300">
            <CheckCircle2 className="w-12 h-12 stroke-[2.2]" />
          </div>
        </div>

        {/* Status Badge */}
        <div className="relative z-10 mt-4 inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-emerald-400 text-xs font-semibold uppercase tracking-widest mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Verification Complete</span>
        </div>

        {/* Title */}
        <h2 className="relative z-10 text-3xl font-extrabold text-white tracking-tight">
          Email Verified Successfully!
        </h2>

        {/* Message */}
        <p className="relative z-10 text-sm text-slate-300 mt-3 leading-relaxed max-w-md mx-auto">
          {message}
        </p>

        {/* Feature Highlights */}
        <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 text-left">
          <div className="p-3.5 bg-slate-950/50 border border-slate-800/80 rounded-2xl flex items-center space-x-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span className="text-xs text-slate-300 font-medium">Full Account Access</span>
          </div>
          <div className="p-3.5 bg-slate-950/50 border border-slate-800/80 rounded-2xl flex items-center space-x-3">
            <Sparkles className="w-5 h-5 text-cyan-400 flex-shrink-0" />
            <span className="text-xs text-slate-300 font-medium">AI Builder Unlocked</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="relative z-10 mt-8">
          <button
            onClick={onGoToLogin}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold rounded-2xl shadow-xl shadow-emerald-500/25 transition duration-200 flex items-center justify-center space-x-2 text-base"
          >
            <span>Log In to Your Account</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifySuccessPage;
