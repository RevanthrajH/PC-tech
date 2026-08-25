import React, { useState, useEffect } from 'react';
import {
  User, ShieldCheck, Key, Laptop, Activity, Save, CheckCircle2,
  AlertCircle, Trash2, Clock, Globe, Cpu, MapPin, Phone, Mail, Sparkles, LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage({ setActiveTab }) {
  const {
    user,
    logout,
    updateProfile,
    fetchActivityLogs,
    fetchSessions,
    revokeSession,
    resetPassword,
    loading
  } = useAuth();

  const [activeSubTab, setActiveSubTab] = useState('details'); // 'details' | 'preferences' | 'security' | 'activity'
  
  // Profile Form State
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [address, setAddress] = useState(user?.profile?.address || '');
  const [city, setCity] = useState(user?.profile?.city || '');
  const [state, setState] = useState(user?.profile?.state || '');
  const [country, setCountry] = useState(user?.profile?.country || 'India');
  const [pincode, setPincode] = useState(user?.profile?.pincode || '');

  // Preferences State
  const [preferredLanguage, setPreferredLanguage] = useState(user?.profile?.preferredLanguage || 'en');
  const [budgetPreference, setBudgetPreference] = useState(user?.profile?.budgetPreference || 'MID_RANGE');
  const [favoriteBrand, setFavoriteBrand] = useState(user?.profile?.favoriteBrand || 'NVIDIA');

  // Security Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Data lists
  const [activityLogs, setActivityLogs] = useState([]);
  const [sessions, setSessions] = useState([]);

  // Banners
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setProfileImage(user.profileImage || '');
      setAddress(user.profile?.address || '');
      setCity(user.profile?.city || '');
      setState(user.profile?.state || '');
      setCountry(user.profile?.country || 'India');
      setPincode(user.profile?.pincode || '');
      setPreferredLanguage(user.profile?.preferredLanguage || 'en');
      setBudgetPreference(user.profile?.budgetPreference || 'MID_RANGE');
      setFavoriteBrand(user.profile?.favoriteBrand || 'NVIDIA');
    }
  }, [user]);

  useEffect(() => {
    if (activeSubTab === 'activity') {
      fetchActivityLogs().then(res => setActivityLogs(res.logs));
    } else if (activeSubTab === 'security') {
      fetchSessions().then(res => setSessions(res.sessions));
    }
  }, [activeSubTab]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    const res = await updateProfile({
      name,
      phone,
      profileImage,
      address,
      city,
      state,
      country,
      pincode,
      preferredLanguage,
      budgetPreference,
      favoriteBrand
    });

    if (res.success) {
      setFeedback({ type: 'success', message: 'Profile & preferences saved successfully!' });
    } else {
      setFeedback({ type: 'error', message: res.message });
    }
  };

  const handleRevokeSession = async (sessionId) => {
    const res = await revokeSession(sessionId);
    if (res.success) {
      setSessions(prev => prev.filter(s => s.id !== sessionId));
      setFeedback({ type: 'success', message: 'Session revoked successfully' });
    } else {
      setFeedback({ type: 'error', message: res.message });
    }
  };

  if (!user) {
    return (
      <div className="min-h-[70vh] bg-[#090d16] text-white flex flex-col items-center justify-center p-6 text-center">
        <ShieldCheck className="w-16 h-16 text-cyan-400 mb-4 animate-pulse" />
        <h2 className="text-2xl font-extrabold font-sans uppercase">Authentication Required</h2>
        <p className="text-slate-300 text-sm mt-2 max-w-md">Please sign in to access your profile settings, security management, and order history.</p>
        <button
          onClick={() => setActiveTab && setActiveTab('home')}
          className="mt-6 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all"
        >
          Return to Home Page
        </button>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#090d16] text-[#f3f4f6] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Profile Banner Card */}
        <div className="relative overflow-hidden glass-panel-glow border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-5">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-indigo-600 p-0.5 shadow-glow">
                  <div className="w-full h-full bg-slate-950 rounded-2xl flex items-center justify-center overflow-hidden">
                    {user.profileImage ? (
                      <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-cyan-400" />
                    )}
                  </div>
                </div>
                <span className="absolute -bottom-1 -right-1 p-1 bg-cyan-500 text-slate-950 rounded-full shadow-md">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
              </div>

              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-extrabold text-white tracking-tight">{user.name}</h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 uppercase">
                    {user.role}
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-mono mt-1 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {user.email}
                  {user.emailVerified && (
                    <span className="text-[10px] text-cyan-300 font-bold bg-cyan-950/80 px-2 py-0.2 rounded-full border border-cyan-500/30">
                      Verified
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab && setActiveTab('orders')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:shadow-glow-cyan text-white text-xs font-mono font-bold transition-all flex items-center gap-2 shadow-glow"
              >
                <Package className="w-4 h-4" />
                <span>My Orders</span>
              </button>

              <button
                onClick={logout}
                className="px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-rose-500/20 hover:text-rose-300 text-slate-300 text-xs font-mono font-bold transition-all flex items-center gap-2 border border-slate-700"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback.message && (
          <div className={`p-4 rounded-2xl border text-xs font-mono font-medium flex items-center gap-3 ${
            feedback.type === 'success' ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}>
            {feedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-cyan-400" /> : <AlertCircle className="w-5 h-5 text-rose-400" />}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-1.5 glass-panel rounded-2xl border border-white/10 font-mono text-xs">
          <button
            onClick={() => setActiveSubTab('details')}
            className={`py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              activeSubTab === 'details' ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan' : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <User className="w-4 h-4" />
            Profile & Address
          </button>

          <button
            onClick={() => setActiveSubTab('preferences')}
            className={`py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              activeSubTab === 'preferences' ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan' : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Cpu className="w-4 h-4" />
            Hardware Preferences
          </button>

          <button
            onClick={() => setActiveSubTab('security')}
            className={`py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              activeSubTab === 'security' ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan' : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Laptop className="w-4 h-4" />
            Active Sessions
          </button>

          <button
            onClick={() => setActiveSubTab('activity')}
            className={`py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              activeSubTab === 'activity' ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan' : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Activity className="w-4 h-4" />
            Activity History
          </button>
        </div>

        {/* TAB 1: PROFILE DETAILS & SHIPPING ADDRESS */}
        {activeSubTab === 'details' && (
          <form onSubmit={handleProfileSubmit} className="glass-panel border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6">
            <h3 className="text-lg font-bold font-sans uppercase text-white tracking-wide border-b border-white/10 pb-3">
              Personal Information & Shipping Address
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Profile Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Street Address</label>
                <input
                  type="text"
                  placeholder="Flat 302, Cyber Heights, MG Road"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">City</label>
                <input
                  type="text"
                  placeholder="Bengaluru"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">State / Province</label>
                <input
                  type="text"
                  placeholder="Karnataka"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Country</label>
                <input
                  type="text"
                  placeholder="India"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Pincode / Zip Code</label>
                <input
                  type="text"
                  placeholder="560001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-white/10">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Profile Changes
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: HARDWARE PREFERENCES */}
        {activeSubTab === 'preferences' && (
          <form onSubmit={handleProfileSubmit} className="glass-panel border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 font-mono text-xs">
            <h3 className="text-lg font-bold font-sans uppercase text-white tracking-wide border-b border-white/10 pb-3">
              PC Builder & Compatibility Preferences
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Preferred Language</label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                >
                  <option value="en">English (en)</option>
                  <option value="hi">Hindi (hi)</option>
                  <option value="es">Spanish (es)</option>
                  <option value="de">German (de)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Budget Preference</label>
                <select
                  value={budgetPreference}
                  onChange={(e) => setBudgetPreference(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                >
                  <option value="ENTRY_LEVEL">Budget / Entry Level (&lt; ₹50,000)</option>
                  <option value="MID_RANGE">Mid-Range Performance (₹50k - ₹1.5L)</option>
                  <option value="HIGH_END">High-End Workstation (₹1.5L - ₹3.0L)</option>
                  <option value="EXTREME_OVERKILL">Extreme Overkill (&gt; ₹3.0L)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Favorite Ecosystem Brand</label>
                <select
                  value={favoriteBrand}
                  onChange={(e) => setFavoriteBrand(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white"
                >
                  <option value="NVIDIA">NVIDIA GeForce</option>
                  <option value="AMD">AMD Radeon & Ryzen</option>
                  <option value="INTEL">Intel Core Ultra</option>
                  <option value="ASUS">ASUS ROG</option>
                  <option value="MSI">MSI Gaming</option>
                  <option value="CORSAIR">Corsair Gaming</option>
                  <option value="ANY">No Preference (Best Value)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-white/10">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-xs font-mono uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Preferences
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: ACTIVE SESSIONS & SECURITY */}
        {activeSubTab === 'security' && (
          <div className="space-y-6 font-mono text-xs">
            <div className="glass-panel border border-white/10 rounded-3xl p-6 sm:p-8">
              <h3 className="text-lg font-bold font-sans uppercase text-white tracking-wide border-b border-white/10 pb-4 mb-6 flex items-center justify-between">
                <span>Active Login Sessions ({sessions.length})</span>
                <span className="text-xs text-slate-400 font-mono font-normal normal-case">
                  Secured with JWT Refresh Token Hashes
                </span>
              </h3>

              {sessions.length === 0 ? (
                <p className="text-slate-400 py-6 text-center">No active background sessions found.</p>
              ) : (
                <div className="space-y-3">
                  {sessions.map((session) => (
                    <div
                      key={session.id}
                      className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-between gap-4 hover:border-cyan-500/40 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                          <Laptop className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">
                            {session.browser} on {session.operatingSystem} ({session.deviceName})
                          </p>
                          <p className="text-slate-400 text-[11px] mt-0.5">
                            IP Address: <code className="text-cyan-400 font-bold">{session.ipAddress}</code> • Signed In: {new Date(session.loginTime).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRevokeSession(session.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Revoke
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: ACTIVITY AUDIT LOG */}
        {activeSubTab === 'activity' && (
          <div className="glass-panel border border-white/10 rounded-3xl p-6 sm:p-8 font-mono text-xs">
            <h3 className="text-lg font-bold font-sans uppercase text-white tracking-wide border-b border-white/10 pb-4 mb-6">
              Security & Account Activity Audit Trail
            </h3>

            {activityLogs.length === 0 ? (
              <p className="text-slate-400 py-6 text-center">No recent security events logged.</p>
            ) : (
              <div className="relative border-l-2 border-slate-800 ml-4 space-y-6 py-2">
                {activityLogs.map((log) => (
                  <div key={log.id} className="relative pl-6">
                    <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-cyan-500 border-4 border-slate-900" />
                    <div className="bg-slate-900/90 p-3.5 rounded-2xl border border-white/10">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-white text-xs">{log.activity}</p>
                        <span className="text-[10px] text-slate-400">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-1 flex items-center gap-2">
                        <span>IP Address: <code className="text-cyan-400 font-bold">{log.ipAddress}</code></span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
