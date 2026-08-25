import React from 'react';
import { XCircle, RefreshCw, ArrowLeft, Clock, ShieldAlert } from 'lucide-react';

interface VerifyFailedPageProps {
  errorReason?: string;
  onResendClick?: () => void;
  onBackToHome?: () => void;
}

export const VerifyFailedPage: React.FC<VerifyFailedPageProps> = ({
  errorReason = 'Invalid or expired verification token. Verification links expire after 15 minutes for your security.',
  onResendClick,
  onBackToHome
}) => {
  return (
    <div className="w-full max-w-lg mx-auto p-6 my-12">
      <div className="relative overflow-hidden backdrop-blur-xl bg-slate-900/80 border border-slate-800 rounded-3xl p-8 md:p-10 shadow-2xl shadow-rose-950/20 text-center transition-all duration-300">
        
        {/* Glow Background Elements */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-64 h-64 bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Failed Icon */}
        <div className="relative z-10 my-4 inline-flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-rose-500/20 blur-xl animate-pulse" />
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-rose-500/30 via-rose-500/20 to-amber-500/10 border-2 border-rose-400/50 flex items-center justify-center text-rose-400 shadow-xl shadow-rose-500/20">
            <XCircle className="w-12 h-12 stroke-[2]" />
          </div>
        </div>

        {/* Status Badge */}
        <div className="relative z-10 mt-4 inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-rose-500/10 border border-rose-500/30 rounded-full text-rose-400 text-xs font-semibold uppercase tracking-widest mb-4">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Verification Failed</span>
        </div>

        {/* Title */}
        <h2 className="relative z-10 text-3xl font-extrabold text-white tracking-tight">
          Link Expired or Invalid
        </h2>

        {/* Message */}
        <p className="relative z-10 text-sm text-slate-300 mt-3 leading-relaxed max-w-md mx-auto">
          {errorReason}
        </p>

        {/* Info Box */}
        <div className="relative z-10 mt-6 p-4 bg-slate-950/60 border border-slate-800 rounded-2xl flex items-start space-x-3 text-left">
          <Clock className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-amber-300 block mb-0.5">Why did this happen?</strong>
            Security tokens automatically expire 15 minutes after issuance or after being clicked once. You can request a fresh verification link anytime.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="relative z-10 mt-8 space-y-3">
          <button
            onClick={onResendClick}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold rounded-2xl shadow-xl shadow-emerald-500/25 transition duration-200 flex items-center justify-center space-x-2 text-base"
          >
            <RefreshCw className="w-5 h-5" />
            <span>Request New Verification Email</span>
          </button>

          {onBackToHome && (
            <button
              onClick={onBackToHome}
              className="w-full py-3 px-6 bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-sm font-semibold rounded-2xl border border-slate-700/80 transition duration-200 flex items-center justify-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyFailedPage;
