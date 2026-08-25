'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Boxes,
  Bot,
  BarChart3,
  Ticket,
  MessageSquare,
  Bell,
  FileSpreadsheet,
  Brain,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Cpu,
  PhoneCall,
  Layers
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Consultations', href: '/consultations', icon: PhoneCall, badge: 'SALES' },
  { label: 'Pre-Built PCs', href: '/pre-builts', icon: Layers, badge: 'OFFICIAL' },
  { label: 'Products', href: '/products', icon: Package },
  { label: 'Orders', href: '/orders', icon: ShoppingCart },
  { label: 'Customers', href: '/customers', icon: Users },
  { label: 'Inventory', href: '/inventory', icon: Boxes },
  { label: 'AI Advisor', href: '/ai-advisor', icon: Bot, badge: 'ADVISOR' },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Coupons', href: '/coupons', icon: Ticket },
  { label: 'Reviews', href: '/reviews', icon: MessageSquare },
  { label: 'Notifications', href: '/notifications', icon: Bell },
  { label: 'Reports', href: '/reports', icon: FileSpreadsheet },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <motion.aside
      animate={{ width: collapsed ? 80 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="relative z-30 flex flex-col h-screen glass-panel border-r border-white/10 bg-[#090d16]/90 backdrop-blur-xl shrink-0"
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/10">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 shadow-glow text-white">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col">
              <span className="font-bold text-lg bg-gradient-to-r from-blue-400 via-cyan-400 to-white bg-clip-text text-transparent tracking-wide">
                PC TECH AI
              </span>
              <span className="text-[10px] text-cyan-400 tracking-wider uppercase font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-cyan-400" /> Admin Engine
              </span>
            </motion.div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5 scrollbar-thin">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative',
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/30 to-cyan-500/20 text-white border border-blue-500/40 shadow-glow'
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                )}
              >
                <Icon
                  className={cn(
                    'w-5 h-5 transition-transform duration-200 group-hover:scale-110 shrink-0',
                    isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-400'
                  )}
                />
                {!collapsed && (
                  <span className="text-sm font-medium tracking-wide truncate">{item.label}</span>
                )}

                {item.badge && !collapsed && (
                  <span className="ml-auto px-2 py-0.5 text-[10px] font-bold rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
                    {item.badge}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Admin User Footer Profile */}
      <div className="p-3 border-t border-white/10">
        <div className={cn('flex items-center gap-3 p-2 rounded-xl bg-white/5 border border-white/5', collapsed && 'justify-center')}>
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-glow">
            {user?.name?.charAt(0) || 'A'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name || 'Admin'}</p>
              <p className="text-[11px] text-cyan-400 truncate">{user?.email || 'admin@pcbuilder.ai'}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={logout}
              title="Logout"
              className="p-2 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </motion.aside>
  );
};
