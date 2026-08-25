'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  Bell,
  Bot,
  User,
  LogOut,
  Sparkles,
  Database,
  Activity,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AdminService } from '@/services/api';
import { SystemNotification } from '@/types/admin';

export const Header: React.FC = () => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);

    // Fetch notifications
    AdminService.getNotifications()
      .then((res) => {
        if (res.data.notifications) setNotifications(res.data.notifications);
      })
      .catch(() => {});

    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = () => {
    AdminService.markNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-3.5 glass-panel border-b border-white/10 bg-[#090d16]/80 backdrop-blur-xl">
      {/* Global Search Bar */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search orders, products, customers, stock..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl glass-input text-white placeholder-slate-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Center Live Clock & System Status */}
      <div className="hidden md:flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <Database className="w-3.5 h-3.5" /> DB Connected
        </div>
        <div className="px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-cyan-400 font-mono text-xs font-semibold">
          <Activity className="w-3.5 h-3.5 inline mr-1" /> {timeStr || '12:00:00 PM'}
        </div>
      </div>

      {/* Action Icons & Admin Profile */}
      <div className="flex items-center gap-3">
        {/* AI Advisor Shortcut */}
        <Link
          href="/ai-advisor"
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600/30 to-cyan-500/20 hover:from-blue-600/40 hover:to-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-semibold shadow-glow transition-all"
        >
          <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
          <span className="hidden sm:inline">AI Advisor</span>
        </Link>

        {/* Notifications Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-500 text-slate-950 font-bold text-[10px] flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 rounded-2xl glass-panel-glow border border-cyan-500/30 p-4 shadow-2xl z-50 text-slate-200">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                <span className="font-bold text-sm text-white">System Alerts</span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkRead}
                    className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3" /> Mark read
                  </button>
                )}
              </div>
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No alerts at present.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-xl border text-xs ${
                        n.read ? 'bg-white/5 border-white/5 text-slate-400' : 'bg-blue-500/10 border-blue-500/30 text-slate-100 font-medium'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-cyan-300">{n.title}</span>
                        <span className="text-[10px] text-slate-500">Just now</span>
                      </div>
                      <p>{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2.5 p-1.5 pl-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 flex items-center justify-center font-bold text-white text-xs shadow-glow">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <span className="hidden lg:inline text-xs font-semibold text-white">{user?.name || 'System Admin'}</span>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-3 w-56 rounded-2xl glass-panel border border-white/10 p-2 shadow-2xl z-50 text-slate-200">
              <div className="px-3 py-2 border-b border-white/10 mb-1">
                <p className="text-xs font-bold text-white">{user?.name || 'Admin User'}</p>
                <p className="text-[10px] text-cyan-400 truncate">{user?.email || 'admin@pcbuilder.ai'}</p>
                <span className="inline-block mt-1 px-2 py-0.5 text-[9px] font-bold rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  Role: ADMIN
                </span>
              </div>
              <Link
                href="/settings"
                onClick={() => setShowUserMenu(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
              >
                <User className="w-3.5 h-3.5 text-cyan-400" /> Settings & Profile
              </Link>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/20 transition-colors mt-1"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
