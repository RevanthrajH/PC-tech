import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Package,
  Truck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  ShoppingBag,
  MapPin,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MyOrdersPage({ setActiveTab, onSelectOrder }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/orders');
      setOrders(res.data.orders || []);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ORDER_PLACED':
      case 'PLACED':
        return { label: 'Order Placed', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' };
      case 'ORDER_CONFIRMED':
        return { label: 'Order Confirmed', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' };
      case 'PROCESSING':
        return { label: 'Processing', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
      case 'PACKED':
        return { label: 'Packed & Tested', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' };
      case 'SHIPPED':
        return { label: 'Shipped', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-glow-cyan' };
      case 'IN_TRANSIT':
        return { label: 'In Transit', color: 'bg-cyan-500/30 text-cyan-200 border-cyan-400 shadow-glow-cyan animate-pulse' };
      case 'OUT_FOR_DELIVERY':
        return { label: 'Out for Delivery', color: 'bg-emerald-500/30 text-emerald-300 border-emerald-400 shadow-glow-emerald animate-pulse' };
      case 'DELIVERED':
        return { label: 'Delivered', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
      case 'CANCELLED':
        return { label: 'Cancelled', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
      case 'RETURN_REQUESTED':
        return { label: 'Return Requested', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' };
      case 'RETURNED':
        return { label: 'Returned', color: 'bg-slate-500/20 text-slate-300 border-slate-500/30' };
      case 'REFUNDED':
        return { label: 'Refunded', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' };
      default:
        return { label: status || 'Placed', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' };
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'ACTIVE' && (o.status === 'DELIVERED' || o.status === 'CANCELLED')) return false;
    if (statusFilter === 'DELIVERED' && o.status !== 'DELIVERED') return false;
    if (statusFilter === 'CANCELLED' && o.status !== 'CANCELLED') return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const matchId = o.id.toLowerCase().includes(q);
      const matchItem = o.items?.some((i) => i.product?.name?.toLowerCase().includes(q));
      const matchCity = o.shippingCity?.toLowerCase().includes(q);
      return matchId || matchItem || matchCity;
    }
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center space-x-2">
            <Package className="w-5 h-5 text-cyan-400" />
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
              Customer Account
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-white mt-1">My Orders & Shipments</h1>
          <p className="text-xs text-slate-300 mt-1 font-medium">
            Track package fulfillment, delivery dates, and view purchase invoices.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-mono font-bold flex items-center space-x-2 transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          <span>Refresh Orders</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel rounded-2xl p-4 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID (e.g. #PC10245), component name, or city..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto font-mono text-xs">
          {[
            { id: 'ALL', label: 'All Orders' },
            { id: 'ACTIVE', label: 'In Transit / Active' },
            { id: 'DELIVERED', label: 'Delivered' },
            { id: 'CANCELLED', label: 'Cancelled' }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all text-[11px] ${
                statusFilter === f.id
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="py-20 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto shadow-glow-cyan" />
          <p className="text-slate-400 text-xs font-mono">Fetching your recent orders...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="glass-panel-glow rounded-3xl p-12 text-center border border-white/10 space-y-4">
          <ShoppingBag className="w-16 h-16 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Orders Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {search ? 'No orders match your search query.' : "You haven't placed any orders yet. Explore our custom PC builder and shop for hardware components."}
          </p>
          <button
            onClick={() => setActiveTab('products')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all mt-2"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const badge = getStatusBadge(order.status);
            const totalItemsCount = order.items?.reduce((sum, item) => sum + (item.quantity || 1), 0) || 1;
            const placedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });
            const estDate = order.estimatedDeliveryDate
              ? new Date(order.estimatedDeliveryDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })
              : '2 to 3 Business Days';

            return (
              <div
                key={order.id}
                className="glass-panel-glow rounded-3xl p-6 sm:p-7 border border-white/10 hover:border-cyan-500/40 transition-all shadow-xl space-y-5 group"
              >
                {/* Order Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-black font-mono text-cyan-400 uppercase tracking-wide">
                        ORDER #{order.id.slice(0, 8).toUpperCase()}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono border ${badge.color}`}>
                        ● {badge.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5 flex items-center space-x-1.5">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>Placed: {placedDate}</span>
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">
                      Estimated Delivery
                    </span>
                    <span className="text-sm font-black text-cyan-300 font-mono flex items-center sm:justify-end space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{estDate}</span>
                    </span>
                  </div>
                </div>

                {/* Items & Shipping Details */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  
                  {/* Product Thumbnails & Summary */}
                  <div className="md:col-span-7 space-y-3">
                    <div className="flex items-center space-x-3 overflow-x-auto pb-1 scrollbar-thin">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="relative shrink-0 group/item">
                          <img
                            src={item.product?.image || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=200&q=80'}
                            alt={item.product?.name}
                            className="w-16 h-16 object-contain bg-slate-950 rounded-2xl p-2 border border-white/10 shadow-md group-hover/item:border-cyan-500/40 transition-colors"
                          />
                          {item.quantity > 1 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-cyan-500 text-slate-950 font-black text-[10px] flex items-center justify-center font-mono">
                              {item.quantity}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-slate-300 font-medium">
                      <span className="font-bold text-white">{totalItemsCount} Hardware Component{totalItemsCount > 1 ? 's' : ''}</span>
                      {order.items?.[0]?.product?.name && (
                        <span className="text-slate-400"> • Including {order.items[0].product.name}</span>
                      )}
                    </p>
                  </div>

                  {/* Destination & Payment Summary */}
                  <div className="md:col-span-5 p-4 rounded-2xl bg-slate-900/80 border border-white/5 space-y-2 text-xs">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 font-mono block">
                          Delivery Destination
                        </span>
                        <p className="text-slate-200 text-xs line-clamp-1 font-medium mt-0.5">
                          {order.shippingCity || 'Bengaluru'}, PIN: {order.shippingPinCode || '560038'}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] font-bold uppercase text-slate-400 font-mono block">
                          Order Total
                        </span>
                        <p className="text-cyan-400 font-black font-mono text-sm">
                          ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Payment: <b className="text-emerald-400">{order.paymentStatus}</b> ({order.paymentMethod})</span>
                      <span className="text-cyan-400 font-semibold">{badge.label}</span>
                    </div>
                  </div>

                </div>

                {/* Bottom Action Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-white/10">
                  <div className="text-xs text-slate-400 flex items-center space-x-2">
                    <Truck className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="line-clamp-1">
                      {order.statusHistory?.length > 0
                        ? order.statusHistory[order.statusHistory.length - 1].message
                        : 'Tracking update in progress.'}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      if (onSelectOrder) onSelectOrder(order);
                      setActiveTab('order-tracking');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center justify-center space-x-2 shrink-0 group-hover:scale-105"
                  >
                    <span>Track Package</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
