'use client';

import React, { useEffect, useState } from 'react';
import {
  Users,
  Search,
  Download,
  Shield,
  Ban,
  Key,
  Trash2,
  Eye,
  Bot,
  Package,
  Heart,
  ShoppingCart,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { AdminService } from '@/services/api';
import { exportToCSV, exportToExcel } from '@/lib/exportUtils';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Customer } from '@/types/admin';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [detailedProfile, setDetailedProfile] = useState<any | null>(null);

  const fetchCustomers = () => {
    setIsLoading(true);
    AdminService.getCustomers({ search })
      .then((res) => {
        if (res.data.customers) setCustomers(res.data.customers);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSelectCustomer = (c: Customer) => {
    setSelectedCustomer(c);
    AdminService.getCustomerById(c.id)
      .then((res) => {
        if (res.data.customer) setDetailedProfile(res.data.customer);
      })
      .catch(() => {});
  };

  const handleBanUser = async (id: string) => {
    if (!confirm('Are you sure you want to suspend/ban this user?')) return;
    try {
      await AdminService.updateCustomerStatus(id, 'BANNED');
      alert('Customer status updated');
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleResetPassword = async (id: string) => {
    try {
      const res = await AdminService.resetCustomerPassword(id, 'Reset@12345');
      alert(res.data.message || 'Password reset triggered');
    } catch (err) {
      alert('Failed to reset password');
    }
  };

  const handleExportCSV = () => {
    const formatted = customers.map((c) => ({
      ID: c.id,
      Name: c.name,
      Email: c.email,
      Phone: c.phone || 'N/A',
      OrdersCount: c.ordersCount,
      TotalSpent: c.totalSpent,
      JoinedDate: c.createdAt
    }));
    exportToCSV('PCTech_Customers', formatted);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-white/10">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-cyan-400" /> Customer Management Directory
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review user profiles, purchase history, saved PC builds, AI consultation history, and account status.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-cyan-400" /> Export Customer List
        </button>
      </div>

      {/* Search */}
      <div className="p-4 glass-panel rounded-2xl border border-white/10">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name or email address..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-white/5 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-white/10">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Orders</th>
                <th className="p-4">Total Spent</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">Loading customers...</td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">No customers found.</td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 font-bold text-white flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-xs text-white">
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <div>{c.name}</div>
                        <div className="text-[10px] text-cyan-400 font-normal">Role: {c.role}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div>{c.email}</div>
                      <div className="text-[10px] text-slate-400">{c.phone || 'No phone'}</div>
                    </td>
                    <td className="p-4 font-bold text-white">{c.ordersCount || 0} orders</td>
                    <td className="p-4 font-extrabold text-cyan-400">{formatCurrency(c.totalSpent || 0)}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        ACTIVE
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleResetPassword(c.id)}
                          title="Reset Password"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-amber-400"
                        >
                          <Key className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleBanUser(c.id)}
                          title="Suspend/Ban"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-rose-400"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleSelectCustomer(c)}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30 text-xs"
                        >
                          Full Profile
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Drawer/Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-3xl p-6 glass-panel-glow rounded-3xl border border-cyan-500/30 text-white space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-lg font-bold text-white shadow-glow">
                  {selectedCustomer.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">{selectedCustomer.name}</h2>
                  <p className="text-xs text-cyan-400">{selectedCustomer.email} • {selectedCustomer.phone || 'No Phone'}</p>
                </div>
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="text-slate-400 hover:text-white font-bold">
                ✕
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                <span className="text-slate-400 block mb-1">Total Lifetime Spent</span>
                <span className="text-lg font-extrabold text-cyan-400">{formatCurrency(selectedCustomer.totalSpent || 0)}</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                <span className="text-slate-400 block mb-1">Total Orders</span>
                <span className="text-lg font-extrabold text-white">{selectedCustomer.ordersCount || 0}</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                <span className="text-slate-400 block mb-1">Saved PC Builds</span>
                <span className="text-lg font-extrabold text-purple-400">{selectedCustomer.savedBuildsCount || 0}</span>
              </div>
            </div>

            {/* Detailed Info Sections */}
            {detailedProfile && (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <h3 className="font-bold text-white mb-1 flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-cyan-400" /> Order History ({detailedProfile.orders?.length || 0})
                  </h3>
                  {detailedProfile.orders?.length === 0 ? (
                    <p className="text-slate-400">No orders placed yet.</p>
                  ) : (
                    <div className="space-y-1.5 mt-2">
                      {detailedProfile.orders?.map((ord: any) => (
                        <div key={ord.id} className="flex justify-between p-2 rounded bg-black/30">
                          <span>#{ord.id.slice(0, 8)} ({ord.status})</span>
                          <span className="font-bold text-white">{formatCurrency(ord.totalAmount)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <h3 className="font-bold text-white mb-1 flex items-center gap-1.5">
                    <Bot className="w-4 h-4 text-purple-400" /> AI Consultation History ({detailedProfile.chatHistories?.length || 0})
                  </h3>
                  <p className="text-slate-400">Recorded AI builder recommendations and PC advice sessions.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
