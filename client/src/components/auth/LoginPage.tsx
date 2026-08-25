import React, { useState } from 'react';
import axios from 'axios';
import { Mail, Lock, LogIn, AlertTriangle, Loader2, ArrowRight, RefreshCw } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess?: (user: any, tokens: { accessToken: string; refreshToken: string }) => void;
  onSwitchToRegister?: () => void;
  onSwitchToResend?: () => void;
  onOpenResetModal?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  onSwitchToRegister,
  onSwitchToResend,
  onOpenResetModal
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnverified, setIsUnverified] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsUnverified(false);

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('/api/auth/login', { email, password });

      if (response.data.status === 'SUCCESS' || response.status === 200) {
        const { user, accessToken, refreshToken } = response.data;
        if (onLoginSuccess) {
          onLoginSuccess(user, { accessToken, refreshToken });
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Please verify your credentials.';
      setError(msg);

      // Detect unverified email status
      if (
        msg.includes('Please verify your email before logging in.') ||
        err.response?.status === 403
      ) {
        setIsUnverified(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6">
      <div className="relative overflow-hidden glass-panel-glow border border-cyan-500/30 rounded-3xl p-8 shadow-2xl transition-all duration-300">
        
        {/* Ambient Top Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="text-center mb-8 relative z-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-indigo-600 text-white mb-3 shadow-glow">
            <LogIn className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h2>
          <p className="text-sm text-slate-300 mt-1 font-medium">Log in to your PC Tech Account</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          
          {/* Error Alert */}
          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl space-y-3 text-rose-300 text-xs animate-in fade-in duration-200">
              <div className="flex items-start space-x-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-semibold block text-sm text-rose-200">Authentication Error</span>
                  <span>{error}</span>
                </div>
              </div>

              {/* Unverified Action Banner */}
              {isUnverified && (
                <div className="pt-2 border-t border-rose-500/20 flex flex-col space-y-2">
                  <span className="text-slate-300 text-xs">
                    Haven't verified your email address yet?
                  </span>
                  <button
                    type="button"
                    onClick={onSwitchToResend}
                    className="w-full py-2 px-3 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-semibold rounded-lg transition duration-200 flex items-center justify-center space-x-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Resend Verification Link</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-white text-xs"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Password</label>
              {onOpenResetModal && (
                <button
                  type="button"
                  onClick={onOpenResetModal}
                  className="text-xs text-cyan-400 hover:underline font-bold"
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-white text-xs"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 px-4 bg-gradient-to-r from-blue-600 via-cyan-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold rounded-xl shadow-glow hover:shadow-glow-cyan transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Switch to Register */}
          <div className="text-center pt-3 text-xs text-slate-300">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="text-cyan-400 font-bold hover:underline"
            >
              Register Now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
