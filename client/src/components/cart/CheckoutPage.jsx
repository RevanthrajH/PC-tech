import React, { useState, useEffect } from 'react';
import { CreditCard, Smartphone, Truck, Lock, ArrowRight, MapPin, User, Phone, CheckCircle2, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import DeliveryLocationMap from '../common/DeliveryLocationMap';

export default function CheckoutPage({ setActiveTab, setLastOrder }) {
  const { cartItems, grandTotal, clearCart, gstAmount, subtotal } = useCart();
  const { user } = useAuth();

  // Address Snapshot State
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '+91 9876543210');
  const [addressLine1, setAddressLine1] = useState(user?.profile?.address || 'MG Road, Indiranagar');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState(user?.profile?.city || 'Bengaluru');
  const [district, setDistrict] = useState('Bengaluru Urban');
  const [state, setState] = useState(user?.profile?.state || 'Karnataka');
  const [country, setCountry] = useState(user?.profile?.country || 'India');
  const [pinCode, setPinCode] = useState(user?.profile?.pincode || '560038');
  const [latitude, setLatitude] = useState(12.9716);
  const [longitude, setLongitude] = useState(77.5946);
  const [isLocationConfirmed, setIsLocationConfirmed] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.name && !fullName) setFullName(user.name);
      if (user.phone && !phone) setPhone(user.phone);
      if (user.profile?.address && !addressLine1) setAddressLine1(user.profile.address);
      if (user.profile?.city && !city) setCity(user.profile.city);
      if (user.profile?.state && !state) setState(user.profile.state);
      if (user.profile?.pincode && !pinCode) setPinCode(user.profile.pincode);
    }
  }, [user]);

  const handleLocationSelect = ({ latitude: newLat, longitude: newLng, address: newAddr, city: newCity, district: newDist, state: newState, pinCode: newPin, confirmed }) => {
    if (newLat !== undefined) setLatitude(newLat);
    if (newLng !== undefined) setLongitude(newLng);
    if (newAddr && !addressLine1) setAddressLine1(newAddr);
    if (newCity) setCity(newCity);
    if (newDist) setDistrict(newDist);
    if (newState) setState(newState);
    if (newPin) setPinCode(newPin);
    if (confirmed !== undefined) {
      setIsLocationConfirmed(confirmed);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      alert('Your cart is empty.');
      return;
    }
    setLoading(true);

    try {
      const fullShippingSnapshot = {
        fullName,
        phone,
        addressLine1,
        addressLine2,
        city,
        district,
        state,
        country,
        pinCode,
        latitude,
        longitude
      };

      const res = await axios.post('/api/orders', {
        items: cartItems,
        totalAmount: grandTotal,
        shippingAddress: fullShippingSnapshot,
        shippingFullName: fullName,
        shippingPhone: phone,
        shippingAddressLine1: addressLine1,
        shippingAddressLine2: addressLine2,
        shippingCity: city,
        shippingDistrict: district,
        shippingState: state,
        shippingCountry: country,
        shippingPinCode: pinCode,
        shippingLatitude: latitude,
        shippingLongitude: longitude,
        paymentMethod,
        deliveryNotes
      });

      const orderData = res.data.order;
      setLastOrder(orderData);
      clearCart();
      setActiveTab('order-tracking');
    } catch (err) {
      console.error('Order Error:', err);
      const errMsg = err.response?.data?.message || 'Failed to place order. Please try again.';
      alert(`Order placement error: ${errMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      
      <div className="mb-8 text-center">
        <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono font-bold uppercase tracking-wider">
          PCI-DSS Compliant • 256-Bit SSL Encrypted
        </span>
        <h1 className="text-3xl font-extrabold text-white mt-2">Secure Express Checkout</h1>
        <p className="text-xs text-slate-300 mt-1 font-medium">Verify your delivery location and select your payment method.</p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Delivery Address & Map Selection */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Section 1: Customer Delivery Address Form */}
          <div className="glass-panel-glow rounded-3xl p-6 border border-cyan-500/30 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-extrabold text-white flex items-center space-x-2">
                <Truck className="w-4 h-4 text-cyan-400" />
                <span>1. Customer Delivery Address</span>
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Address snapshot saved with order</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center space-x-1">
                  <User className="w-3 h-3 text-cyan-400" />
                  <span>Full Name *</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full p-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center space-x-1">
                  <Phone className="w-3 h-3 text-cyan-400" />
                  <span>Contact Phone Number *</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full p-2.5 rounded-xl glass-input text-xs font-mono text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-1">Address Line 1 (Flat / House / Street) *</label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="Flat 402, Cyber Residency, 100 Feet Road"
                  className="w-full p-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-1">Address Line 2 (Landmark / Area)</label>
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="Near Indiranagar Metro Station"
                  className="w-full p-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full p-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">District / Region</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Bengaluru Urban"
                  className="w-full p-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Karnataka"
                  className="w-full p-2.5 rounded-xl glass-input text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">PIN Code *</label>
                <input
                  type="text"
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="560038"
                  className="w-full p-2.5 rounded-xl glass-input text-xs font-mono font-bold text-cyan-300"
                />
              </div>
            </div>

            {/* Interactive Map Section */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-300 flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Select Delivery Location on Map</span>
                </label>
                <span className="text-[10px] text-cyan-400 font-mono">
                  {isLocationConfirmed ? '✓ Location Confirmed' : 'Click map to pin destination'}
                </span>
              </div>

              <DeliveryLocationMap
                latitude={latitude}
                longitude={longitude}
                pinCode={pinCode}
                address={`${addressLine1}, ${city}`}
                isInteractive={true}
                onLocationSelect={handleLocationSelect}
                height="200px"
              />
            </div>
          </div>

          {/* Section 2: Payment Options */}
          <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
            <h3 className="text-sm font-extrabold text-white flex items-center space-x-2">
              <CreditCard className="w-4 h-4 text-cyan-400" />
              <span>2. Payment Option</span>
            </h3>

            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'UPI', label: 'UPI / Google Pay / PhonePe', icon: Smartphone },
                { id: 'CREDIT_CARD', label: 'Credit / Debit Card', icon: CreditCard },
                { id: 'NET_BANKING', label: 'Net Banking', icon: Lock },
                { id: 'COD', label: 'Cash on Delivery', icon: Truck }
              ].map((pm) => (
                <button
                  type="button"
                  key={pm.id}
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`p-3 rounded-2xl border text-left transition-all flex items-center space-x-3 ${
                    paymentMethod === pm.id
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 font-extrabold shadow-glow-cyan'
                      : 'bg-slate-900/80 text-slate-300 border-white/10 hover:border-cyan-500/40'
                  }`}
                >
                  <pm.icon className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs">{pm.label}</span>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Delivery Instructions / Notes (Optional)</label>
              <input
                type="text"
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="e.g. Leave package with building security if unavailable"
                className="w-full p-2.5 rounded-xl glass-input text-xs text-slate-200"
              />
            </div>
          </div>

        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel-glow rounded-3xl p-6 border border-cyan-500/30 space-y-4 shadow-xl sticky top-24">
            <h3 className="text-sm font-extrabold text-white flex items-center justify-between">
              <span>Order Summary</span>
              <span className="text-xs text-cyan-400 font-mono font-bold">({cartItems.length} Products)</span>
            </h3>

            <div className="space-y-3 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
              {cartItems.map((item) => (
                <div key={item.product.id} className="flex justify-between items-center text-xs p-2 rounded-xl bg-slate-900/60 border border-white/5">
                  <div className="flex items-center space-x-2">
                    <img src={item.product.image} alt={item.product.name} className="w-9 h-9 object-contain bg-slate-950 rounded-lg p-1 border border-white/10" />
                    <div>
                      <span className="text-slate-200 font-medium line-clamp-1 text-[11px]">{item.product.name}</span>
                      <span className="text-slate-400 text-[10px]">Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-bold text-cyan-300 font-mono text-xs">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            {/* Estimated Delivery Note */}
            <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/20 text-xs font-mono text-slate-300 flex items-center space-x-2">
              <Truck className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <span className="text-cyan-300 font-bold block text-[11px]">Estimated Express Delivery</span>
                <span className="text-[10px] text-slate-400">Ships within 24h via insured courier</span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2 text-xs text-slate-300 font-mono">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span>GST (18%)</span><span>₹{gstAmount.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-emerald-400"><span>Express Insured Shipping</span><span>FREE</span></div>
              <div className="flex justify-between text-white font-bold text-base pt-2 border-t border-white/10 font-sans">
                <span>Total Amount</span>
                <span className="text-cyan-400 font-mono font-black">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || cartItems.length === 0}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider hover:shadow-glow-cyan transition-all shadow-glow flex items-center justify-center space-x-2 mt-4 disabled:opacity-50"
            >
              <span>{loading ? 'Processing Order...' : 'Confirm & Complete Order'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </form>

    </div>
  );
}
