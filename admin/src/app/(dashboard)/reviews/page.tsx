'use client';

import React, { useEffect, useState } from 'react';
import { MessageSquare, Star, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { AdminService } from '@/services/api';
import { ProductReview } from '@/types/admin';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReviews = () => {
    setIsLoading(true);
    AdminService.getReviews()
      .then((res) => setReviews(res.data.reviews || []))
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await AdminService.deleteReview(id);
      setReviews(reviews.filter((r) => r.id !== id));
    } catch (err) {
      alert('Failed to delete review');
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 glass-panel rounded-3xl border border-white/10">
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-cyan-400" /> Customer Product Reviews Moderation
        </h1>
        <p className="text-xs text-slate-400 mt-1">Approve, reject, or remove customer reviews and star ratings.</p>
      </div>

      <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-white/5 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-white/10">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Comment</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">Loading reviews...</td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">No reviews found.</td>
                </tr>
              ) : (
                reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-white/5">
                    <td className="p-4 font-bold text-white">{r.product?.name || 'Hardware Product'}</td>
                    <td className="p-4">
                      <p className="font-bold text-white">{r.user?.name || 'Customer'}</p>
                      <p className="text-[10px] text-slate-400">{r.user?.email}</p>
                    </td>
                    <td className="p-4 flex items-center gap-1 text-amber-400 font-bold">
                      <Star className="w-4 h-4 fill-amber-400" /> {r.rating} / 5
                    </td>
                    <td className="p-4 text-slate-300 max-w-xs">{r.comment || 'No comment provided'}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
