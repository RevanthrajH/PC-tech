import React, { useState } from 'react';
import axios from 'axios';
import { Mail, RefreshCw, CheckCircle, AlertTriangle, Loader2, ArrowLeft } from 'lucide-react';

interface ResendVerificationPageProps {
  onBackToLogin?: () => void;
  initialEmail?: string;
}

export const ResendVerificationPage: React.FC<ResendVerificationPageProps> = ({
  onBackToLogin,
  initialEmail = ''
}) => {
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('/api/auth/resend-verification', { email });

      if (response.data.status === 'SUCCESS' || response.status === 200) {
        setSuccess(
          response.data.message ||
            'A new 15-minute verification link has been sent to your email address.'
        );
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        'Failed to resend verification email. Please check your address or try again later.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6">
      <div className="relative overflow-hidden backdrop-blur-xl bg-slate-900/80 border border-slate-800 rounded-3xl p-8 shadow-2xl shadow-emerald-950/20 transition-all duration-300">
        
        {/* Glow */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="text-center mb-8 relative z-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 text-emerald-400 mb-3 shadow-lg shadow-emerald-500/10">
            <RefreshCw className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Resend Verification Email</h2>
          <p className="text-sm text-slate-400 mt-1">Request a new 15-minute activation link</p>
        </div>

        {/* Success View */}
        {success ? (
          <div className="relative z-10 text-center py-4 space-y-6 animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto text-emerald-400 animate-bounce">
              <CheckCircle className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Email Sent!</h3>
              <p className="text-sm text-slate-300 leading-relaxed px-2">
                {success}
              </p>
              <p className="text-xs text-amber-400 font-medium">
                ⏱️ Remember: Links expire in 15 minutes.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3">
              <button
                onClick={onBackToLogin}
                className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/25 transition duration-200 flex items-center justify-center space-x-2"
              >
                <span>Back to Login</span>
                <ArrowLeft className="w-4 h-4 rotate-180" />
              </button>
            </div>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
            
            {/* Error Banner */}
            {error && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start space-x-3 text-rose-300 text-xs animate-in fade-in duration-200">
                <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                <span className="leading-tight">{error}</span>
              </div>
            )}

            {/* Email Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Registered Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Maximum 3 emails allowed every 10 minutes to prevent abuse.
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/25 transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Sending Email...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>Send Verification Email</span>
                </>
              )}
            </button>

            {/* Back Button */}
            {onBackToLogin && (
              <div className="text-center pt-3">
                <button
                  type="button"
                  onClick={onBackToLogin}
                  className="text-xs text-slate-400 hover:text-emerald-400 inline-flex items-center space-x-1 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Return to Login</span>
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};

export default ResendVerificationPage;
