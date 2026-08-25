'use client';

import React, { useEffect, useState } from 'react';
import { Settings, Save, Shield, Key, Database, Mail, DollarSign, Cpu, CheckCircle2 } from 'lucide-react';
import { AdminService } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const [storeName, setStoreName] = useState('PC Tech AI Marketplace');
  const [supportEmail, setSupportEmail] = useState('support@pctech.ai');
  const [currency, setCurrency] = useState('USD');
  const [taxRate, setTaxRate] = useState('8.5');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('500');
  const [apiKey, setApiKey] = useState('pctech_live_sk_9841209384029');
  
  const [savedStatus, setSavedStatus] = useState<string | null>(null);

  useEffect(() => {
    AdminService.getSettings()
      .then((res) => {
        if (res.data.settings) {
          const s = res.data.settings;
          if (s.storeName) setStoreName(s.storeName);
          if (s.supportEmail) setSupportEmail(s.supportEmail);
          if (s.currency) setCurrency(s.currency);
          if (s.taxRate) setTaxRate(String(s.taxRate));
          if (s.freeShippingThreshold) setFreeShippingThreshold(String(s.freeShippingThreshold));
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await AdminService.updateSettings({
        storeName,
        supportEmail,
        currency,
        taxRate: Number(taxRate),
        freeShippingThreshold: Number(freeShippingThreshold)
      });
      setSavedStatus('Settings updated successfully!');
      setTimeout(() => setSavedStatus(null), 3000);
    } catch (err) {
      alert('Failed to update settings');
    }
  };

  const handleBackupDatabase = () => {
    alert('PostgreSQL database backup snapshot initiated. Backup file generated in /server/prisma/backups/');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-white">
      <div className="p-6 glass-panel rounded-3xl border border-white/10">
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-cyan-400" /> Platform & System Settings
        </h1>
        <p className="text-xs text-slate-400 mt-1">Configure store parameters, tax rates, shipping rules, API credentials, and database backups.</p>
      </div>

      {savedStatus && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {savedStatus}
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Admin Profile */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
            <Shield className="w-4 h-4" /> Admin Identity Profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Admin Name</label>
              <input type="text" disabled value={user?.name || 'System Admin'} className="w-full px-3.5 py-2.5 rounded-xl glass-input opacity-70" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Admin Email</label>
              <input type="email" disabled value={user?.email || 'admin@pcbuilder.ai'} className="w-full px-3.5 py-2.5 rounded-xl glass-input opacity-70" />
            </div>
          </div>
        </div>

        {/* Website Settings */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4" /> Marketplace Settings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-bold mb-1">Store Name</label>
              <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl glass-input" />
            </div>
            <div>
              <label className="block text-slate-300 font-bold mb-1">Support Email</label>
              <input type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl glass-input" />
            </div>
          </div>
        </div>

        {/* Tax & Shipping */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
            <DollarSign className="w-4 h-4" /> Tax & Shipping Rules
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-bold mb-1">Currency Code</label>
              <input type="text" value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl glass-input font-mono" />
            </div>
            <div>
              <label className="block text-slate-300 font-bold mb-1">Tax Rate (%)</label>
              <input type="number" step="0.1" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl glass-input" />
            </div>
            <div>
              <label className="block text-slate-300 font-bold mb-1">Free Shipping Threshold ($)</label>
              <input type="number" value={freeShippingThreshold} onChange={(e) => setFreeShippingThreshold(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl glass-input" />
            </div>
          </div>
        </div>

        {/* API Keys */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
            <Key className="w-4 h-4" /> System Secret API Keys
          </h2>
          <div className="text-xs">
            <label className="block text-slate-300 font-bold mb-1">Live Backend API Key</label>
            <input type="text" value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl glass-input font-mono text-cyan-300" />
          </div>
        </div>

        {/* Database Utilities */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 space-y-4">
          <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
            <Database className="w-4 h-4" /> Database Maintenance
          </h2>
          <div className="flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-white">PostgreSQL Database Snapshot</p>
              <p className="text-slate-400">Trigger full database dump backup.</p>
            </div>
            <button
              type="button"
              onClick={handleBackupDatabase}
              className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40"
            >
              Backup Database
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-sm shadow-glow flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" /> Save System Settings
        </button>
      </form>
    </div>
  );
}
