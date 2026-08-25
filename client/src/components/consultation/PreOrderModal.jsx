import React, { useState } from 'react';
import { Package, X, CheckCircle2, DollarSign, ShieldCheck, User, Phone, Mail, Clock } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function PreOrderModal({ isOpen, onClose, build, requirements }) {
  const { user } = useAuth();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [paymentOption, setPaymentOption] = useState('UNPAID');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [preOrderResult, setPreOrderResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const totalAmount = build?.totalPrice || requirements?.budget || 75000;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !customerEmail) {
      setErrorMessage('Please provide your name, phone number, and email address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const payload = {
        requirementId: requirements?.id || null,
        buildId: build?.id || build?.buildName || null,
        preBuiltId: build?.id && !build?.tierKey ? build.id : null,
        customerName,
        customerEmail,
        customerPhone,
        buildSnapshot: build || {},
        totalAmount: Number(totalAmount),
        paymentStatus: paymentOption === 'PAID' ? 'PREORDER_PAID' : 'PENDING',
        notes
      };

      const res = await axios.post('/api/consultation/pre-order', payload);
      setPreOrderResult(res.data);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to place pre-order reservation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg glass-panel-glow rounded-3xl border border-cyan-500/40 bg-[#090d16]/95 p-6 text-white relative shadow-2xl overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {preOrderResult ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto animate-bounce shadow-glow">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-white">Pre-Order Confirmed!</h3>
            <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
              Your pre-order reservation (ID: <strong className="text-cyan-400 font-mono">#{preOrderResult.preOrderId?.slice(0, 8)}</strong>) has been logged with status <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono font-bold text-[11px]">{preOrderResult.orderStatus}</span>.
            </p>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-left max-w-sm mx-auto space-y-1">
              <p className="text-slate-400"><strong>Hardware Build:</strong> {build?.buildName || build?.name}</p>
              <p className="text-slate-400"><strong>Total Value:</strong> ₹{Number(totalAmount).toLocaleString('en-IN')}</p>
              <p className="text-slate-400"><strong>Payment Type:</strong> {paymentOption === 'PAID' ? 'Direct Pre-Order Payment' : 'Pay on Delivery / Inspection'}</p>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan transition-all mt-4"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono font-bold uppercase mb-2">
                <Package className="w-3 h-3 text-cyan-400" />
                <span>Turn-Key Hardware Reservation</span>
              </div>
              <h2 className="text-xl font-extrabold text-white">Pre-Order This Build</h2>
              <p className="text-xs text-slate-400 mt-1">
                Reserve your custom system build and component allocation in PC Tech pipeline.
              </p>
            </div>

            {/* Selected Build Card */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <div className="flex justify-between items-center">
                <h4 className="font-extrabold text-white text-xs">{build?.buildName || build?.name}</h4>
                <span className="font-mono text-cyan-300 font-extrabold text-sm">₹{Number(totalAmount).toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-1">{build?.purpose || requirements?.purpose}</p>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold">
                {errorMessage}
              </div>
            )}

            {/* Payment Choice */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">Select Pre-Order Payment Option</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentOption('UNPAID')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    paymentOption === 'UNPAID'
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <p className="font-bold text-xs text-white">Reserve (Pay Later)</p>
                  <p className="text-[10px] text-slate-400 mt-1">Place inquiry & lock component allocation without upfront payment.</p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentOption('PAID')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    paymentOption === 'PAID'
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <p className="font-bold text-xs text-white">Pre-Order & Pay Now</p>
                  <p className="text-[10px] text-slate-400 mt-1">Priority queue assembly with full payment confirmation.</p>
                </button>
              </div>
            </div>

            {/* Customer Inputs */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Your Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl glass-input text-white font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="rahul@example.com"
                      className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Delivery / Assembly Instructions (Optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Need fast dispatch, special cable management, or OS setup..."
                  className="w-full p-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 hover:from-blue-500 hover:to-cyan-300 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Package className="w-4 h-4" />
              <span>{isSubmitting ? 'Confirming Pre-Order...' : `Confirm Pre-Order (₹${Number(totalAmount).toLocaleString('en-IN')})`}</span>
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
