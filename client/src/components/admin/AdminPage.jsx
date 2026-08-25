import React, { useState, useEffect } from 'react';
import { ShieldCheck, TrendingUp, Users, Package, ShoppingBag, Plus, RefreshCw, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

export default function AdminPage({ products }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAdminStats = async () => {
    try {
      const res = await axios.get('/api/admin/stats');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load admin stats', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-400">ADMIN CONTROL CENTER</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white mt-1">Platform Analytics & Management</h1>
        </div>

        <button
          onClick={fetchAdminStats}
          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 transition-all"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Revenue', val: `₹${(stats?.totalRevenue || 1245000).toLocaleString('en-IN')}`, icon: TrendingUp, color: 'text-emerald-400' },
          { label: 'Total Orders', val: stats?.totalOrders || 48, icon: ShoppingBag, color: 'text-cyan-400' },
          { label: 'Active Users', val: stats?.totalUsers || 120, icon: Users, color: 'text-purple-400' },
          { label: 'Inventory Items', val: products.length || 23, icon: Package, color: 'text-amber-400' }
        ].map((m, i) => (
          <div key={i} className="glass-panel rounded-3xl p-6 border border-slate-800 flex items-center space-x-4">
            <div className={`p-3.5 rounded-2xl bg-slate-950 border border-slate-800 ${m.color}`}>
              <m.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase">{m.label}</p>
              <p className="text-xl font-black text-white mt-0.5">{m.val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders Management Table */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
        <h3 className="text-sm font-extrabold text-white">Recent System Orders</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">Order ID</th>
                <th className="p-3">User ID</th>
                <th className="p-3">Total Amount</th>
                <th className="p-3">Payment Method</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {(stats?.recentOrders || []).map((o) => (
                <tr key={o.id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-mono text-emerald-400">#{o.id.substring(0, 8)}</td>
                  <td className="p-3">{o.userId}</td>
                  <td className="p-3 font-bold text-white">₹{o.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="p-3">{o.paymentMethod}</td>
                  <td className="p-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
