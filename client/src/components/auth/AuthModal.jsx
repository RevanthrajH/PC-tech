import React, { useState } from 'react';
import { X, Lock, Mail, User, Phone, ShieldCheck, KeyRound, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthModal({ onOpenResetModal }) {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
    loginUser,
    registerUser,
    resendVerificationEmail,
    forgotPassword,
    loading
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [demoResetToken, setDemoResetToken] = useState('');

  if (!isAuthModalOpen) return null;

  // Password strength calculation
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: 'None', color: 'bg-slate-700' };
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score: 25, label: 'Weak', color: 'bg-rose-500' };
    if (score === 2) return { score: 50, label: 'Fair', color: 'bg-amber-500' };
    if (score === 3) return { score: 75, label: 'Good', color: 'bg-teal-400' };
    return { score: 100, label: 'Strong', color: 'bg-emerald-400' };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setDemoResetToken('');

    if (authMode === 'login') {
      const res = await loginUser(email, password);
      if (!res.success) {
        setErrorMsg(res.message);
      }
    } else if (authMode === 'register') {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match');
        return;
      }
      if (!agreeTerms) {
        setErrorMsg('Please agree to the Terms & Conditions');
        return;
      }
      const res = await registerUser(name, email, password, phone);
      if (res.success) {
        setSuccessMsg(res.message || 'Registration successful! A verification email has been sent. Please verify your email before logging in.');
      } else {
        setErrorMsg(res.message);
      }
    } else if (authMode === 'forgot') {
      const res = await forgotPassword(email);
      if (res.success) {
        setSuccessMsg(res.message);
        if (res.resetToken) {
          setDemoResetToken(res.resetToken);
        }
      } else {
        setErrorMsg(res.message);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden text-slate-100">
        
        {/* Glow Accent background */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close button */}
        <button
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-3">
            {authMode === 'forgot' ? <KeyRound className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
          </div>
          <h3 className="text-xl font-extrabold text-white uppercase tracking-tight font-syne">
            {authMode === 'login' && 'Welcome Back'}
            {authMode === 'register' && 'Create Free Account'}
            {authMode === 'forgot' && 'Reset Your Password'}
          </h3>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            {authMode === 'login' && 'Access saved builds, wishlist & order history'}
            {authMode === 'register' && 'Join thousands of PC builders & enthusiasts'}
            {authMode === 'forgot' && 'Enter your registered email to receive reset instructions'}
          </p>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950 rounded-xl mb-6 border border-slate-800 font-mono text-xs">
          <button
            onClick={() => { setAuthMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`py-2 rounded-lg font-bold transition-all ${
              authMode === 'login' ? 'bg-emerald-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setAuthMode('register'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`py-2 rounded-lg font-bold transition-all ${
              authMode === 'register' ? 'bg-emerald-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Register
          </button>
          <button
            onClick={() => { setAuthMode('forgot'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`py-2 rounded-lg font-bold transition-all ${
              authMode === 'forgot' ? 'bg-emerald-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Forgot
          </button>
        </div>

        {/* Error Feedback Banner */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-start gap-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <div className="flex-1">
              <span>{errorMsg}</span>
              {errorMsg.includes('verify your email') && (
                <div className="mt-2 pt-2 border-t border-rose-500/20">
                  <button
                    type="button"
                    onClick={async () => {
                      setErrorMsg('');
                      const res = await resendVerificationEmail(email);
                      if (res.success) setSuccessMsg(res.message);
                      else setErrorMsg(res.message);
                    }}
                    className="text-cyan-400 hover:underline font-bold text-[11px]"
                  >
                    Click here to resend verification email
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Success Feedback Banner */}
        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-start gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            <div>
              <p>{successMsg}</p>
              {demoResetToken && (
                <div className="mt-2 pt-2 border-t border-emerald-500/20 text-[11px] font-mono">
                  <p className="text-slate-300">Generated Token:</p>
                  <code className="text-emerald-400 break-all select-all font-bold block my-1">{demoResetToken}</code>
                  {onOpenResetModal && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsAuthModalOpen(false);
                        onOpenResetModal(demoResetToken);
                      }}
                      className="mt-1 inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline font-bold"
                    >
                      Click here to Reset Password Now <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          {authMode === 'register' && (
            <div>
              <label className="block text-slate-300 mb-1 font-semibold">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder="Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-white transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-slate-300 mb-1 font-semibold">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-white transition-colors"
              />
            </div>
          </div>

          {authMode === 'register' && (
            <div>
              <label className="block text-slate-300 mb-1 font-semibold">Phone Number (Optional)</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="tel"
                  placeholder="+91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-white transition-colors"
                />
              </div>
            </div>
          )}

          {authMode !== 'forgot' && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-slate-300 font-semibold">Password</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="text-[11px] text-emerald-400 hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-white transition-colors"
                />
              </div>

              {/* Password Strength Indicator */}
              {authMode === 'register' && password && (
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">Password Strength:</span>
                    <span className="font-bold text-slate-200">{strength.label}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${strength.color}`}
                      style={{ width: `${strength.score}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {authMode === 'register' && (
            <div>
              <label className="block text-slate-300 mb-1 font-semibold">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-white transition-colors"
                />
              </div>
            </div>
          )}

          {authMode === 'login' && (
            <div className="flex items-center justify-between py-1 text-slate-400">
              <label className="flex items-center gap-2 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-emerald-500 focus:ring-0"
                />
                Remember Me
              </label>
            </div>
          )}

          {authMode === 'register' && (
            <div className="flex items-center gap-2 pt-1 text-slate-400 text-[11px]">
              <input
                type="checkbox"
                required
                id="terms"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="rounded bg-slate-950 border-slate-800 text-emerald-500 focus:ring-0"
              />
              <label htmlFor="terms">
                I agree to the <span className="text-emerald-400 underline cursor-pointer">Terms of Service</span> & <span className="text-emerald-400 underline cursor-pointer">Privacy Policy</span>
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-black font-extrabold text-xs uppercase tracking-wider hover:opacity-90 transition-all shadow-lg shadow-emerald-500/25 mt-2 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                {authMode === 'login' && 'Sign In to Account'}
                {authMode === 'register' && 'Create Account'}
                {authMode === 'forgot' && 'Send Reset Token'}
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
