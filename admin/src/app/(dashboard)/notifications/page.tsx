'use client';

import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, AlertTriangle, ShoppingCart, Star } from 'lucide-react';
import { AdminService } from '@/services/api';
import { SystemNotification } from '@/types/admin';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);

  const fetchNotifications = () => {
    AdminService.getNotifications()
      .then((res) => setNotifications(res.data.notifications || []))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = () => {
    AdminService.markNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-6 glass-panel rounded-3xl border border-white/10">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Bell className="w-6 h-6 text-cyan-400" /> Admin System Alerts & Notifications
          </h1>
          <p className="text-xs text-slate-400 mt-1">Real-time alerts for low stock levels, new customer orders, and reviews.</p>
        </div>

        <button
          onClick={handleMarkAllRead}
          className="px-4 py-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-500/40 flex items-center gap-1.5"
        >
          <CheckCircle2 className="w-4 h-4" /> Mark All as Read
        </button>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
              n.read ? 'bg-white/5 border-white/5 text-slate-400' : 'bg-cyan-500/10 border-cyan-500/30 text-white font-medium shadow-glow'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-white/10 text-cyan-400">
                {n.type === 'LOW_STOCK' ? <AlertTriangle className="w-5 h-5 text-rose-400" /> : <ShoppingCart className="w-5 h-5 text-cyan-400" />}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{n.title}</h3>
                <p className="text-xs text-slate-300 mt-0.5">{n.message}</p>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              {n.read ? 'Read' : 'Unread'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
