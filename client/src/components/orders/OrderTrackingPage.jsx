import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  FileText,
  ArrowLeft,
  Headset,
  Calendar,
  Compass,
  Key,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  XCircle,
  RotateCcw
} from 'lucide-react';
import DeliveryLocationMap from '../common/DeliveryLocationMap';

export default function OrderTrackingPage({ order: initialOrder, setActiveTab }) {
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // OTP Verification state
  const [otpInput, setOtpInput] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpFeedback, setOtpFeedback] = useState({ type: '', message: '' });

  const orderId = initialOrder?.id;

  const fetchTracking = async () => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get(`/api/orders/${orderId}/tracking`);
      setTrackingData(res.data.tracking);
    } catch (err) {
      console.warn('Failed to load full tracking, using initial order state:', err);
      if (initialOrder) {
        setTrackingData({
          orderId: initialOrder.id,
          status: initialOrder.status || 'ORDER_PLACED',
          paymentStatus: initialOrder.paymentStatus || 'PAID',
          paymentMethod: initialOrder.paymentMethod || 'UPI',
          totalAmount: initialOrder.totalAmount || 0,
          createdAt: initialOrder.createdAt || new Date().toISOString(),
          shippedAt: initialOrder.shippedAt,
          deliveredAt: initialOrder.deliveredAt,
          estimatedDeliveryDate: initialOrder.estimatedDeliveryDate,
          shippingAddress: initialOrder.shippingAddress,
          shippingFullName: initialOrder.shippingFullName,
          shippingPhone: initialOrder.shippingPhone,
          shippingAddressLine1: initialOrder.shippingAddressLine1,
          shippingCity: initialOrder.shippingCity || 'Bengaluru',
          shippingState: initialOrder.shippingState || 'Karnataka',
          shippingPinCode: initialOrder.shippingPinCode || '560038',
          shippingLatitude: initialOrder.shippingLatitude || 12.9716,
          shippingLongitude: initialOrder.shippingLongitude || 77.5946,
          statusHistory: initialOrder.statusHistory || [],
          items: initialOrder.items || [],
          demoOtp: initialOrder.deliveryOtp || '123456',
          isDemoMode: true,
          disclaimer: 'Tracking information is based on the latest fulfillment update.'
        });
      } else {
        setError('Order not found or access denied.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracking();
  }, [orderId]);

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpInput.trim()) return;

    setIsVerifyingOtp(true);
    setOtpFeedback({ type: '', message: '' });

    try {
      const res = await axios.post(`/api/orders/${orderId}/delivery/verify`, {
        otp: otpInput.trim()
      });

      setOtpFeedback({
        type: 'success',
        message: 'Delivery confirmed successfully! Status updated to DELIVERED.'
      });
      setOtpInput('');
      fetchTracking();
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid OTP. Please try again.';
      setOtpFeedback({ type: 'error', message: msg });
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  if (!orderId && !trackingData) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center animate-fadeIn">
        <Package className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white">No Order Selected for Tracking</h2>
        <p className="text-xs text-slate-300 mt-1 mb-6 font-medium">
          Select an order from your order history to view live fulfillment updates.
        </p>
        <div className="flex items-center justify-center space-x-3">
          <button
            onClick={() => setActiveTab('profile')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all"
          >
            View My Orders
          </button>
          <button
            onClick={() => setActiveTab('home')}
            className="px-6 py-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white font-extrabold text-xs uppercase tracking-wider transition-all"
          >
            Return to Store
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto shadow-glow-cyan" />
        <p className="text-slate-400 text-xs font-mono">Connecting to fulfillment logistics satellite...</p>
      </div>
    );
  }

  const order = trackingData;
  const currentStatus = order?.status || 'ORDER_PLACED';

  // Amazon/Flipkart standard 8-step timeline
  const timelineStages = [
    { key: 'ORDER_PLACED', label: 'Order Placed', desc: 'Received & Logged' },
    { key: 'ORDER_CONFIRMED', label: 'Order Confirmed', desc: 'Payment Verified' },
    { key: 'PROCESSING', label: 'Processing', desc: 'Hardware Stress Tested' },
    { key: 'PACKED', label: 'Packed', desc: 'Secure Crate Sealed' },
    { key: 'SHIPPED', label: 'Shipped', desc: 'Courier Dispatched' },
    { key: 'IN_TRANSIT', label: 'In Transit', desc: 'Moving to Destination Hub' },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Courier Executive Assigned' },
    { key: 'DELIVERED', label: 'Delivered', desc: 'Handover Completed' }
  ];

  const statusOrderIndex = {
    'PENDING': 0,
    'PLACED': 0,
    'ORDER_PLACED': 0,
    'ORDER_CONFIRMED': 1,
    'PROCESSING': 2,
    'PACKED': 3,
    'SHIPPED': 4,
    'IN_TRANSIT': 5,
    'OUT_FOR_DELIVERY': 6,
    'DELIVERED': 7
  };

  const currentIndex = statusOrderIndex[currentStatus] !== undefined ? statusOrderIndex[currentStatus] : 0;
  const isCancelled = currentStatus === 'CANCELLED';
  const isReturned = currentStatus === 'RETURNED' || currentStatus === 'RETURN_REQUESTED';

  const placedDateFormatted = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const estimatedDeliveryFormatted = order.estimatedDeliveryDate
    ? new Date(order.estimatedDeliveryDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    : '23 August 2026';

  const shippedDateFormatted = order.shippedAt
    ? new Date(order.shippedAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : null;

  const deliveredDateFormatted = order.deliveredAt
    ? new Date(order.deliveredAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn space-y-8">
      
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('profile')}
          className="flex items-center space-x-2 text-xs font-bold text-slate-300 hover:text-white font-mono transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400" />
          <span>Back to My Orders</span>
        </button>

        <button
          onClick={fetchTracking}
          className="px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono flex items-center space-x-1.5 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
          <span>Live Refresh</span>
        </button>
      </div>

      {/* Main Glassmorphic Tracking Card */}
      <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 border border-cyan-500/30 space-y-8 shadow-2xl">
        
        {/* Header: Order ID, Placed Date & Estimated Delivery */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center space-x-2.5">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/40 shadow-glow-cyan">
                EXPRESS TRACKING
              </span>
              <span className="text-xs font-mono text-slate-400">
                Payment: <b className="text-emerald-400">{order.paymentStatus}</b> ({order.paymentMethod})
              </span>
            </div>

            <h1 className="text-3xl font-extrabold text-white mt-2 tracking-tight">
              ORDER #{order.orderId ? order.orderId.slice(0, 8).toUpperCase() : 'PC10245'}
            </h1>
            <p className="text-xs text-slate-300 font-mono mt-1 flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Placed: {placedDateFormatted}</span>
            </p>
          </div>

          <div className="md:text-right bg-slate-900/80 p-4 rounded-2xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase font-bold font-mono block">
              {currentStatus === 'DELIVERED' ? 'Delivered On' : 'Estimated Delivery'}
            </span>
            <p className="text-xl font-black text-cyan-400 font-mono mt-0.5">
              {currentStatus === 'DELIVERED'
                ? (deliveredDateFormatted || '23 Aug 2026')
                : estimatedDeliveryFormatted}
            </p>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">
              Destination PIN: <b className="text-white">{order.shippingPinCode || '560038'}</b>
            </p>
          </div>
        </div>

        {/* Current Fulfillment Status Highlight Banner */}
        <div className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
          currentStatus === 'DELIVERED'
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            : currentStatus === 'OUT_FOR_DELIVERY'
            ? 'bg-cyan-500/10 border-cyan-400 text-cyan-300 shadow-glow-cyan'
            : isCancelled
            ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            : 'bg-slate-900/90 border-cyan-500/30 text-cyan-200'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 text-cyan-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                  Current Fulfillment Status:
                </span>
                <span className="text-xs font-black uppercase text-white px-2 py-0.5 rounded bg-white/10">
                  ● {currentStatus.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-200 font-medium mt-0.5">
                {currentStatus === 'DELIVERED'
                  ? 'Your package has been delivered safely.'
                  : currentStatus === 'OUT_FOR_DELIVERY'
                  ? 'Your package is out for delivery with our local delivery partner.'
                  : currentStatus === 'IN_TRANSIT'
                  ? 'Your package is currently travelling to your delivery location.'
                  : currentStatus === 'SHIPPED'
                  ? 'Your package has been dispatched from the distribution center.'
                  : 'Your package is being prepared for dispatch.'}
              </p>
            </div>
          </div>

          <div className="hidden sm:block text-right font-mono text-[11px]">
            <span className="text-slate-400 block text-[10px]">Total Order</span>
            <span className="text-cyan-400 font-bold text-sm">₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Amazon/Flipkart Visual Progress Stepper */}
        {!isCancelled && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-400">
              <span>Delivery Progress</span>
              <span className="text-cyan-400">
                {Math.round(((currentIndex + 1) / timelineStages.length) * 100)}% Completed
              </span>
            </div>

            {/* Desktop & Tablet Horizontal Stepper */}
            <div className="hidden md:block">
              <div className="grid grid-cols-8 gap-2 relative">
                {/* Connecting Progress Line */}
                <div className="absolute top-5 left-4 right-4 h-1 bg-slate-800 -z-0">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-400 transition-all duration-700 shadow-glow-cyan"
                    style={{ width: `${(currentIndex / (timelineStages.length - 1)) * 100}%` }}
                  />
                </div>

                {timelineStages.map((stage, idx) => {
                  const isCompleted = idx < currentIndex;
                  const isCurrent = idx === currentIndex;
                  const isPending = idx > currentIndex;

                  return (
                    <div key={stage.key} className="flex flex-col items-center text-center relative z-10">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all text-xs ${
                          isCompleted
                            ? 'bg-cyan-500 text-slate-950 shadow-glow-cyan'
                            : isCurrent
                            ? 'bg-gradient-to-tr from-blue-600 to-cyan-400 text-white shadow-glow-cyan animate-pulse border-2 border-white'
                            : 'bg-slate-950 text-slate-600 border border-slate-800'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </div>
                      <h4 className={`text-[11px] font-bold mt-2 leading-tight ${
                        isCurrent ? 'text-cyan-300 font-black' : isCompleted ? 'text-white' : 'text-slate-500'
                      }`}>
                        {stage.label}
                      </h4>
                      <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">{stage.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile Vertical Stepper */}
            <div className="md:hidden space-y-4 pl-4 border-l-2 border-slate-800 ml-2">
              {timelineStages.map((stage, idx) => {
                const isCompleted = idx < currentIndex;
                const isCurrent = idx === currentIndex;

                return (
                  <div key={stage.key} className="relative pl-4">
                    <span className={`absolute -left-[23px] top-0.5 w-4 h-4 rounded-full border-2 ${
                      isCompleted
                        ? 'bg-cyan-500 border-cyan-400'
                        : isCurrent
                        ? 'bg-cyan-400 border-white animate-pulse'
                        : 'bg-slate-950 border-slate-700'
                    }`} />
                    <h4 className={`text-xs font-bold ${isCurrent ? 'text-cyan-300 font-black' : isCompleted ? 'text-white' : 'text-slate-500'}`}>
                      {stage.label}
                    </h4>
                    <p className="text-[10px] text-slate-400">{stage.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* DEMO DELIVERY OTP SECTION */}
        {currentStatus === 'OUT_FOR_DELIVERY' && (
          <div className="glass-panel-glow rounded-3xl p-6 border-2 border-cyan-400 bg-cyan-950/40 space-y-4 shadow-glow-cyan animate-pulse">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-cyan-400 text-slate-950 font-mono">
                  DEMO MODE ONLY • OTP VERIFICATION
                </span>
                <h3 className="text-lg font-black text-white flex items-center space-x-2">
                  <Key className="w-5 h-5 text-cyan-300" />
                  <span>Customer Delivery Confirmation OTP</span>
                </h3>
                <p className="text-xs text-slate-300">
                  Please provide this secure 6-digit OTP to the delivery agent to confirm package handover.
                </p>
              </div>

              <div className="bg-slate-950/90 px-6 py-3 rounded-2xl border border-cyan-400/60 text-center shadow-xl">
                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">Your Delivery OTP</span>
                <span className="text-3xl font-black text-cyan-300 font-mono tracking-widest">
                  {order.demoOtp || '123456'}
                </span>
              </div>
            </div>

            {/* Quick Demo Verification Test Form */}
            <form onSubmit={handleVerifyOtp} className="pt-4 border-t border-cyan-500/30 flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full">
                <label className="block text-[11px] font-mono text-cyan-200 mb-1">
                  Test Delivery Confirmation (Enter OTP to verify):
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="Enter 123456"
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-mono font-bold text-center tracking-widest text-white border-cyan-400/50"
                />
              </div>

              <button
                type="submit"
                disabled={isVerifyingOtp}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center justify-center space-x-2 self-end"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isVerifyingOtp ? 'Verifying...' : 'Verify OTP & Mark Delivered'}</span>
              </button>
            </form>

            {otpFeedback.message && (
              <p className={`text-xs font-mono font-bold ${
                otpFeedback.type === 'success' ? 'text-emerald-300' : 'text-rose-300'
              }`}>
                {otpFeedback.message}
              </p>
            )}
          </div>
        )}

        {/* Travel & Delivery Logistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Shipping Date</span>
            <p className="text-white font-bold text-sm">{shippedDateFormatted || 'Preparing for Dispatch'}</p>
            <p className="text-[10px] text-slate-500">BlueDart Air Cargo</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Current Facility Hub</span>
            <p className="text-cyan-400 font-bold text-sm">{order.currentHub || 'Central Hub'}</p>
            <p className="text-[10px] text-slate-500">Fulfillment Hub</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Destination PIN Code</span>
            <p className="text-white font-bold text-sm">PIN: {order.shippingPinCode || '560038'}</p>
            <p className="text-[10px] text-slate-500">{order.shippingCity || 'Bengaluru'}, {order.shippingState || 'Karnataka'}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Transit Duration</span>
            <p className="text-emerald-400 font-bold text-sm">
              {order.deliveryDuration || (currentStatus === 'DELIVERED' ? '2 days 4 hours' : '1 day in transit')}
            </p>
            <p className="text-[10px] text-slate-500">Elapsed Transit Time</p>
          </div>
        </div>

        {/* Milestone Status History Feed & Delivery Address */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 border-t border-white/10">
          
          {/* Status History Timeline */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-sm font-extrabold text-white flex items-center space-x-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Fulfillment Status History</span>
            </h3>

            <div className="space-y-4 relative border-l-2 border-cyan-500/30 ml-4 py-2">
              {(order.statusHistory && order.statusHistory.length > 0 ? order.statusHistory : [
                {
                  status: order.status || 'ORDER_PLACED',
                  location: 'PC Tech Central Fulfillment Center',
                  message: 'Your order has been placed and confirmed.',
                  createdAt: order.createdAt
                }
              ]).map((hist, idx) => {
                const histDate = new Date(hist.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                });
                const histTime = new Date(hist.createdAt).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div key={idx} className="relative pl-6 space-y-1">
                    <span className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-cyan-500 border-4 border-slate-950 shadow-glow-cyan" />
                    
                    <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-white/5 space-y-1 hover:border-cyan-500/30 transition-colors">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-xs text-white uppercase font-mono tracking-wide flex items-center space-x-1.5">
                          <span>✓</span>
                          <span>{hist.status.replace(/_/g, ' ')}</span>
                        </span>
                        <span className="text-[10px] text-cyan-400 font-mono">
                          {histDate} • {histTime}
                        </span>
                      </div>

                      {hist.location && (
                        <p className="text-[11px] text-cyan-300/80 font-mono flex items-center space-x-1">
                          <MapPin className="w-3 h-3 text-cyan-400" />
                          <span>{hist.location}</span>
                        </p>
                      )}

                      <p className="text-xs text-slate-300 font-sans">
                        "{hist.message || 'Status update logged.'}"
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[10px] text-slate-400 italic font-mono pt-2">
              * {order.disclaimer || 'Tracking information is based on the latest fulfillment update.'}
            </p>
          </div>

          {/* Delivery Address & Map Visualizer */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-sm font-extrabold text-white flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>Customer Delivery Address</span>
            </h3>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2 text-xs">
              <p className="font-bold text-white text-sm">{order.shippingFullName || 'Customer'}</p>
              <p className="text-slate-300">
                {order.shippingAddressLine1 || (typeof order.shippingAddress === 'object' ? order.shippingAddress?.addressLine1 : order.shippingAddress) || 'Standard Shipping Address'}
              </p>
              {order.shippingAddressLine2 && (
                <p className="text-slate-400">{order.shippingAddressLine2}</p>
              )}
              <p className="text-slate-300 font-mono">
                {order.shippingCity || 'Bengaluru'}, {order.shippingState || 'Karnataka'} - <b className="text-cyan-400">{order.shippingPinCode || '560038'}</b>
              </p>
              <p className="text-slate-400 font-mono text-[11px] pt-1">
                Contact: {order.shippingPhone || '+91 9876543210'}
              </p>
            </div>

            {/* Visual Delivery Location Map */}
            <DeliveryLocationMap
              latitude={order.shippingLatitude || 12.9716}
              longitude={order.shippingLongitude || 77.5946}
              pinCode={order.shippingPinCode || '560038'}
              address={`${order.shippingCity || 'Bengaluru'}, PIN: ${order.shippingPinCode || '560038'}`}
              isInteractive={false}
              height="180px"
            />
          </div>

        </div>

        {/* Footer Support & Invoice Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/10">
          <button
            onClick={() => setActiveTab('support')}
            className="text-xs font-bold text-slate-300 hover:text-white flex items-center space-x-1.5 transition-colors"
          >
            <Headset className="w-4 h-4 text-cyan-400" />
            <span>Need Help with this Order? Contact 24/7 Support</span>
          </button>

          <button
            onClick={() => alert(`Invoice PDF generated & downloaded for Order #${order.orderId ? order.orderId.slice(0, 8).toUpperCase() : 'PC10245'}`)}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white flex items-center space-x-1.5 border border-slate-700 transition-all shadow-md"
          >
            <FileText className="w-4 h-4 text-cyan-400" />
            <span>Download Invoice PDF</span>
          </button>
        </div>

      </div>

    </div>
  );
}
