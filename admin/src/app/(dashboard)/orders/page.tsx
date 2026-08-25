'use client';

import React, { useEffect, useState } from 'react';
import {
  ShoppingCart,
  Search,
  Filter,
  Download,
  FileText,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  Eye,
  RefreshCw,
  Printer,
  MapPin,
  Compass,
  Key,
  ShieldCheck,
  Calendar,
  User,
  Phone,
  AlertTriangle,
  ExternalLink,
  Package,
  Layers
} from 'lucide-react';
import { AdminService } from '@/services/api';
import { exportToCSV, generateOrderInvoicePDF } from '@/lib/exportUtils';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';
import { Order, OrderStatus } from '@/types/admin';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Status update modal form state
  const [newStatus, setNewStatus] = useState<OrderStatus>('PROCESSING');
  const [statusLocation, setStatusLocation] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [updateFeedback, setUpdateFeedback] = useState<{ type: string; message: string }>({ type: '', message: '' });

  // OTP Verification state for Admin/Delivery Agent
  const [otpInput, setOtpInput] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpFeedback, setOtpFeedback] = useState<{ type: string; message: string }>({ type: '', message: '' });

  const fetchOrders = () => {
    setIsLoading(true);
    AdminService.getOrders({ status: statusFilter, search })
      .then((res) => {
        if (res.data.orders) {
          setOrders(res.data.orders);
          // If selected order is open, update its state
          if (selectedOrder) {
            const updated = res.data.orders.find((o: Order) => o.id === selectedOrder.id);
            if (updated) setSelectedOrder(updated);
          }
        }
      })
      .catch((err) => console.error('Failed to fetch admin orders:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleSelectOrder = (order: Order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setStatusLocation(order.shippingCity ? `${order.shippingCity} Distribution Hub` : 'Central Warehouse');
    setStatusMessage('');
    setOtpInput('');
    setOtpFeedback({ type: '', message: '' });
    setUpdateFeedback({ type: '', message: '' });
    if (order.estimatedDeliveryDate) {
      setEstimatedDeliveryDate(new Date(order.estimatedDeliveryDate).toISOString().split('T')[0]);
    }
  };

  const handleFulfillmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setIsUpdatingStatus(true);
    setUpdateFeedback({ type: '', message: '' });

    try {
      const res = await AdminService.updateOrderStatus(selectedOrder.id, {
        status: newStatus,
        location: statusLocation.trim() || undefined,
        message: statusMessage.trim() || undefined,
        estimatedDeliveryDate: estimatedDeliveryDate || undefined
      });

      const updated = res.data.order;
      setOrders(orders.map((o) => (o.id === updated.id ? updated : o)));
      setSelectedOrder(updated);
      setUpdateFeedback({ type: 'success', message: `Order status successfully updated to ${newStatus} with audit log.` });
      setStatusMessage('');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update order status';
      setUpdateFeedback({ type: 'error', message: msg });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAdminVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !otpInput.trim()) return;

    setIsVerifyingOtp(true);
    setOtpFeedback({ type: '', message: '' });

    try {
      const res = await AdminService.verifyDeliveryOtp(selectedOrder.id, otpInput.trim());
      const updated = res.data.order;
      setOrders(orders.map((o) => (o.id === updated.id ? updated : o)));
      setSelectedOrder(updated);
      setOtpFeedback({ type: 'success', message: 'Delivery OTP verified successfully! Order marked as DELIVERED.' });
      setOtpInput('');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid OTP. Please check customer OTP.';
      setOtpFeedback({ type: 'error', message: msg });
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleExportCSV = () => {
    const formatted = orders.map((o) => ({
      OrderID: o.id,
      Customer: o.user?.name || o.shippingFullName || 'N/A',
      Email: o.user?.email || 'N/A',
      Phone: o.shippingPhone || o.user?.phone || 'N/A',
      City: o.shippingCity || 'N/A',
      PIN: o.shippingPinCode || 'N/A',
      Amount: o.totalAmount,
      Status: o.status,
      PaymentStatus: o.paymentStatus,
      PaymentMethod: o.paymentMethod,
      EstimatedDelivery: o.estimatedDeliveryDate || 'N/A',
      DeliveredAt: o.deliveredAt || 'N/A',
      Date: o.createdAt
    }));
    exportToCSV('PCTech_Orders_Fulfillment', formatted);
  };

  // Metrics summary
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const activeOrdersCount = orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length;
  const outForDeliveryCount = orders.filter((o) => o.status === 'OUT_FOR_DELIVERY').length;
  const deliveredCount = orders.filter((o) => o.status === 'DELIVERED').length;

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-white/10 shadow-xl">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/30">
              LOGISTICS CONTROL SUITE
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2 mt-1">
            <ShoppingCart className="w-6 h-6 text-cyan-400" /> Order Fulfillment & Delivery Tracking
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor shipments, dispatch status transitions, coordinate delivery milestones, and verify customer OTPs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchOrders}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:shadow-glow-cyan text-white text-xs font-bold flex items-center gap-1.5 shadow-glow transition-all"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', val: orders.length, icon: Layers, color: 'text-cyan-400' },
          { label: 'Active in Transit', val: activeOrdersCount, icon: Truck, color: 'text-amber-400' },
          { label: 'Out for Delivery (OTP Pending)', val: outForDeliveryCount, icon: Key, color: 'text-purple-400' },
          { label: 'Delivered Packages', val: deliveredCount, icon: CheckCircle, color: 'text-emerald-400' }
        ].map((m, idx) => (
          <div key={idx} className="p-4 rounded-2xl glass-panel border border-white/10 flex items-center space-x-3.5">
            <div className="p-3 rounded-xl bg-slate-950 border border-white/10">
              <m.icon className={`w-5 h-5 ${m.color}`} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">{m.label}</p>
              <p className="text-xl font-extrabold text-white mt-0.5">{m.val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 glass-panel rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer name, email, PIN code or city..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl glass-input text-white bg-slate-900 focus:outline-none font-mono"
          >
            <option value="">All Fulfillment Statuses</option>
            <option value="ORDER_PLACED">Order Placed</option>
            <option value="ORDER_CONFIRMED">Order Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="PACKED">Packed</option>
            <option value="SHIPPED">Shipped</option>
            <option value="IN_TRANSIT">In Transit</option>
            <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="RETURN_REQUESTED">Return Requested</option>
            <option value="RETURNED">Returned</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-white/5 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-white/10 font-mono">
              <tr>
                <th className="p-4">Order Ref</th>
                <th className="p-4">Customer Details</th>
                <th className="p-4">Destination</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Fulfillment Status</th>
                <th className="p-4">Estimated Delivery</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-mono">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-cyan-400 mb-2" />
                    Loading fulfillment orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-mono">
                    No orders matching the specified filter criteria.
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const estDate = o.estimatedDeliveryDate
                    ? new Date(o.estimatedDeliveryDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short'
                      })
                    : 'N/A';

                  return (
                    <tr key={o.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-mono font-bold text-cyan-400">
                        #{o.id.slice(0, 8).toUpperCase()}
                      </td>

                      <td className="p-4">
                        <p className="font-bold text-white">{o.shippingFullName || o.user?.name || 'Customer'}</p>
                        <p className="text-[10px] text-slate-400">{o.user?.email || o.shippingPhone || 'No Email'}</p>
                      </td>

                      <td className="p-4">
                        <p className="text-slate-200 font-medium line-clamp-1">{o.shippingCity || 'Bengaluru'}</p>
                        <p className="text-[10px] text-cyan-400 font-mono">PIN: {o.shippingPinCode || '560038'}</p>
                      </td>

                      <td className="p-4 font-black text-white font-mono">
                        ₹{Number(o.totalAmount || 0).toLocaleString('en-IN')}
                      </td>

                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-slate-200 font-mono">
                          {o.paymentStatus} ({o.paymentMethod || 'UPI'})
                        </span>
                      </td>

                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold font-mono ${getStatusColor(o.status)}`}>
                          ● {o.status.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td className="p-4 text-slate-300 font-mono text-[11px]">
                        {estDate}
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => generateOrderInvoicePDF(o)}
                            title="Print / Download PDF Invoice"
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
                          >
                            <Printer className="w-4 h-4 text-cyan-400" />
                          </button>
                          <button
                            onClick={() => handleSelectOrder(o)}
                            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600/40 to-cyan-500/30 hover:from-blue-600/60 hover:to-cyan-500/50 text-cyan-300 text-xs font-bold border border-cyan-500/40 transition-all flex items-center space-x-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Manage</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* COMPREHENSIVE ORDER DETAIL & FULFILLMENT CONTROL DRAWER / MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-4xl p-6 sm:p-8 glass-panel-glow rounded-3xl border border-cyan-500/40 text-white space-y-6 max-h-[92vh] overflow-y-auto shadow-2xl">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/30">
                    FULFILLMENT INSPECTION
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono border ${getStatusColor(selectedOrder.status)}`}>
                    ● {selectedOrder.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <h2 className="text-2xl font-extrabold text-white mt-1">
                  Order Ref: <span className="text-cyan-400 font-mono">#{selectedOrder.id.slice(0, 8).toUpperCase()}</span>
                </h2>
                <p className="text-xs text-slate-400 font-mono">Placed on {formatDate(selectedOrder.createdAt)}</p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center text-sm font-bold transition-all"
              >
                ✕
              </button>
            </div>

            {/* OTP VERIFICATION CARD (When OUT_FOR_DELIVERY) */}
            {selectedOrder.status === 'OUT_FOR_DELIVERY' && (
              <div className="p-5 rounded-2xl bg-cyan-950/40 border border-cyan-400 space-y-3 shadow-glow-cyan">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Key className="w-5 h-5 text-cyan-300" />
                    <span className="font-bold text-sm text-white">Delivery Handover OTP Verification</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-cyan-400 text-slate-950 text-[10px] font-mono font-bold">
                    DEMO OTP: {selectedOrder.deliveryOtp || '123456'}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Ask the customer for their 6-digit confirmation OTP to complete package delivery handover.
                </p>

                <form onSubmit={handleAdminVerifyOtp} className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Enter customer OTP (123456)"
                    className="flex-1 px-4 py-2 rounded-xl glass-input text-xs font-mono font-bold text-center tracking-widest text-white border-cyan-400/50"
                  />
                  <button
                    type="submit"
                    disabled={isVerifyingOtp}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan uppercase font-mono transition-all flex items-center space-x-1.5"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isVerifyingOtp ? 'Verifying...' : 'Verify & Complete Delivery'}</span>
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

            {/* FULFILLMENT STATUS UPDATER FORM */}
            <form onSubmit={handleFulfillmentSubmit} className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 font-mono flex items-center space-x-2">
                  <Truck className="w-4 h-4" />
                  <span>Update Fulfillment Stage & Location Hub</span>
                </h3>
                <span className="text-[10px] text-slate-400 font-mono">Appends to public tracking history</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Target Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                    className="w-full px-3 py-2 rounded-xl glass-input text-white bg-slate-900"
                  >
                    <option value="ORDER_CONFIRMED">Order Confirmed</option>
                    <option value="PROCESSING">Processing & Assembly</option>
                    <option value="PACKED">Packed & Sealed</option>
                    <option value="SHIPPED">Shipped via BlueDart</option>
                    <option value="IN_TRANSIT">In Transit to Hub</option>
                    <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                    <option value="RETURN_REQUESTED">Return Requested</option>
                    <option value="RETURNED">Returned</option>
                    <option value="REFUNDED">Refunded</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Facility / Hub Location</label>
                  <input
                    type="text"
                    value={statusLocation}
                    onChange={(e) => setStatusLocation(e.target.value)}
                    placeholder="e.g. Chennai Distribution Center"
                    className="w-full px-3 py-2 rounded-xl glass-input text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Estimated Delivery Date</label>
                  <input
                    type="date"
                    value={estimatedDeliveryDate}
                    onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-input text-white"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-slate-300 font-bold mb-1">Status Update Message (Visible to Customer)</label>
                  <input
                    type="text"
                    value={statusMessage}
                    onChange={(e) => setStatusMessage(e.target.value)}
                    placeholder="e.g. Package arrived at Bengaluru Sorting Facility. Dispatched for local hub."
                    className="w-full px-3 py-2 rounded-xl glass-input text-white font-sans"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  {updateFeedback.message && (
                    <span className={`text-xs font-mono font-bold ${
                      updateFeedback.type === 'success' ? 'text-emerald-300' : 'text-rose-300'
                    }`}>
                      {updateFeedback.message}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isUpdatingStatus}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs uppercase font-mono shadow-glow hover:shadow-glow-cyan transition-all"
                >
                  {isUpdatingStatus ? 'Dispatching...' : 'Commit Status Update'}
                </button>
              </div>
            </form>

            {/* Customer Details & Real Google Maps Location */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
              
              {/* Snapshot Delivery Address Card */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <p className="text-cyan-400 font-bold uppercase text-[10px] font-mono flex items-center space-x-1">
                  <User className="w-3.5 h-3.5" />
                  <span>Customer & Delivery Address Snapshot</span>
                </p>
                <div className="space-y-1">
                  <p className="font-bold text-white text-sm">
                    {selectedOrder.shippingFullName || selectedOrder.user?.name || 'Customer'}
                  </p>
                  <p className="text-slate-300 leading-relaxed">
                    {selectedOrder.shippingAddressLine1 || (typeof selectedOrder.shippingAddress === 'object' ? selectedOrder.shippingAddress?.addressLine1 : selectedOrder.shippingAddress) || 'Standard Address'}
                    {selectedOrder.shippingAddressLine2 ? `, ${selectedOrder.shippingAddressLine2}` : ''}
                  </p>
                  <p className="text-slate-200 font-mono text-xs">
                    {selectedOrder.shippingCity || 'Bengaluru'}, {selectedOrder.shippingState || 'Karnataka'}
                  </p>
                  <p className="text-cyan-300 font-mono font-bold text-xs">
                    Delivery PIN: {selectedOrder.shippingPinCode || '560038'}
                  </p>
                  <p className="text-slate-400 font-mono text-[11px] pt-1">
                    Contact Phone: {selectedOrder.shippingPhone || selectedOrder.user?.phone || 'N/A'} • Email: {selectedOrder.user?.email}
                  </p>
                </div>
              </div>

              {/* Delivery GPS Coordinates & Google Maps Link */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/30 space-y-3 flex flex-col justify-between shadow-lg">
                <div className="space-y-1.5">
                  <p className="text-cyan-400 font-bold uppercase text-[10px] font-mono flex items-center space-x-1">
                    <Compass className="w-3.5 h-3.5" />
                    <span>Real Delivery GPS Coordinates</span>
                  </p>
                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/5 space-y-1 font-mono text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Latitude:</span>
                      <span className="text-white font-bold">{selectedOrder.shippingLatitude ? selectedOrder.shippingLatitude.toFixed(6) : '12.971600'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Longitude:</span>
                      <span className="text-white font-bold">{selectedOrder.shippingLongitude ? selectedOrder.shippingLongitude.toFixed(6) : '77.594600'}</span>
                    </div>
                    <div className="flex justify-between text-[11px] pt-1 border-t border-white/5">
                      <span className="text-slate-400">Location:</span>
                      <span className="text-cyan-300 font-sans font-medium">{selectedOrder.shippingCity || 'Bengaluru'}, {selectedOrder.shippingState || 'Karnataka'}</span>
                    </div>
                  </div>
                </div>

                <a
                  href={`https://www.google.com/maps?q=${selectedOrder.shippingLatitude || 12.9716},${selectedOrder.shippingLongitude || 77.5946}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-600 to-cyan-500 hover:shadow-glow-cyan text-white text-xs font-mono font-extrabold flex items-center justify-center space-x-2 transition-all shadow-md"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open in Google Maps</span>
                </a>
              </div>

            </div>

            {/* Order Items */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">
                Order Items ({selectedOrder.items?.length || 0})
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin">
                {selectedOrder.items?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 text-xs">
                    <div className="flex items-center space-x-3">
                      <img
                        src={item.product?.image || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=100&q=80'}
                        alt={item.product?.name}
                        className="w-10 h-10 object-contain bg-slate-950 rounded-lg p-1 border border-white/10"
                      />
                      <div>
                        <p className="font-bold text-white">{item.product?.name || 'Hardware Component'}</p>
                        <p className="text-[10px] text-slate-400">Qty: {item.quantity} • Brand: {item.product?.brand || 'PC Tech'}</p>
                      </div>
                    </div>
                    <span className="font-black text-cyan-400 font-mono">
                      ₹{Number(item.price || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Chronological Status History */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 font-mono">
                Fulfillment Audit Trail ({selectedOrder.statusHistory?.length || 0} Milestones)
              </h3>

              <div className="space-y-3 relative border-l-2 border-cyan-500/30 ml-3 py-1">
                {(selectedOrder.statusHistory && selectedOrder.statusHistory.length > 0 ? selectedOrder.statusHistory : [
                  {
                    status: selectedOrder.status,
                    location: 'Central Fulfillment Facility',
                    message: 'Order created in system.',
                    createdAt: selectedOrder.createdAt,
                    createdBy: 'SYSTEM'
                  }
                ]).map((hist, idx) => (
                  <div key={idx} className="relative pl-5 space-y-1 text-xs">
                    <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-cyan-500 border-2 border-slate-950" />
                    <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-cyan-300 font-mono uppercase">
                          ✓ {hist.status.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {formatDate(hist.createdAt)}
                        </span>
                      </div>
                      {hist.location && (
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                          Hub: <b className="text-white">{hist.location}</b> • Logged by: {hist.createdBy || 'SYSTEM'}
                        </p>
                      )}
                      <p className="text-slate-300 text-xs mt-1 font-sans">
                        "{hist.message || 'Status recorded.'}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                onClick={() => generateOrderInvoicePDF(selectedOrder)}
                className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 font-bold text-xs border border-cyan-500/40 flex items-center gap-1.5 transition-all shadow-md"
              >
                <Printer className="w-4 h-4" /> Download PDF Invoice
              </button>

              <div className="text-right">
                <span className="text-xs text-slate-400 font-mono">Grand Total: </span>
                <span className="text-xl font-black text-white font-mono">
                  ₹{Number(selectedOrder.totalAmount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
