'use client';

import React, { useEffect, useState } from 'react';
import { Ticket, Plus, Trash2, Tag, Calendar, CheckCircle2 } from 'lucide-react';
import { AdminService } from '@/services/api';
import { Coupon } from '@/types/admin';

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FLAT'>('PERCENTAGE');
  const [value, setValue] = useState('');
  const [minOrder, setMinOrder] = useState('100');

  const fetchCoupons = () => {
    AdminService.getCoupons()
      .then((res) => setCoupons(res.data.coupons || []))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await AdminService.createCoupon({
        code,
        discountType,
        value: Number(value),
        minOrder: Number(minOrder)
      });
      setShowCreateModal(false);
      setCode('');
      setValue('');
      fetchCoupons();
    } catch (err) {
      alert('Failed to create coupon');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await AdminService.deleteCoupon(id);
      setCoupons(coupons.filter((c) => c.id !== id));
    } catch (err) {
      alert('Failed to delete coupon');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-6 glass-panel rounded-3xl border border-white/10">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Ticket className="w-6 h-6 text-cyan-400" /> Coupon & Discount Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">Create promotional codes, percentage/flat discounts, usage limits, and expiration dates.</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Create Coupon Code
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="p-5 glass-panel-glow rounded-3xl border border-cyan-500/30 text-white relative">
            <div className="flex items-center justify-between mb-3">
              <span className="px-3 py-1 rounded-xl bg-cyan-500/20 text-cyan-400 font-mono font-bold text-sm tracking-wider border border-cyan-500/40">
                {c.code}
              </span>
              <button onClick={() => handleDelete(c.id)} className="text-rose-400 hover:text-rose-300">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xl font-extrabold text-white">
              {c.discountType === 'PERCENTAGE' ? `${c.value}% OFF` : `$${c.value} FLAT OFF`}
            </p>
            <p className="text-xs text-slate-400 mt-1">Min Order: ${c.minOrder} | Uses: {c.usedCount}/{c.maxUses}</p>
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400">
              <span>Expires: {c.expiresAt}</span>
              <span className="text-emerald-400 font-bold">Active</span>
            </div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <form onSubmit={handleCreateCoupon} className="w-full max-w-md p-6 glass-panel-glow rounded-3xl border border-cyan-500/30 text-white space-y-4">
            <h2 className="text-base font-bold text-white">Create Promotional Coupon</h2>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Coupon Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. CYBER2026"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white font-mono uppercase"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Discount Type</label>
                <select
                  value={discountType}
                  onChange={(e: any) => setDiscountType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white bg-slate-900"
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FLAT">Flat Amount ($)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Discount Value</label>
                <input
                  type="number"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="15"
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Minimum Order ($)</label>
              <input
                type="number"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowCreateModal(false)} type="button" className="px-4 py-2 text-xs font-bold text-slate-400">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow">
                Create Coupon
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
