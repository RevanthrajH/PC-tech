import React, { useState } from 'react';
import { X, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CartDrawer({ isOpen, onClose, onProceedToCheckout }) {
  const { 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    couponCode, 
    applyCoupon, 
    subtotal, 
    discountAmount, 
    gstAmount, 
    shippingFee, 
    grandTotal 
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');

  if (!isOpen) return null;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponMsg(res.message);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#090d16] border-l border-white/10 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
          
          {/* Header */}
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <div className="flex items-center space-x-2">
                <ShoppingCart className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-extrabold text-white">Your Cart ({cartItems.length})</h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Item List */}
            {cartItems.length > 0 ? (
              <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1 scrollbar-thin">
                {cartItems.map((item) => (
                  <div key={item.product.id} className="p-3.5 rounded-2xl glass-panel border border-white/10 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img src={item.product.image} alt={item.product.name} className="w-12 h-12 object-contain bg-slate-950 p-1 rounded-xl border border-white/10" />
                      <div>
                        <h4 className="text-xs font-bold text-white line-clamp-1">{item.product.name}</h4>
                        <p className="text-[10px] text-cyan-400 font-extrabold font-mono mt-0.5">₹{item.product.price.toLocaleString('en-IN')}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1.5 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 text-xs font-mono">
                        <button onClick={() => updateQuantity(item.product.id, -1)} className="text-slate-400 hover:text-white">-</button>
                        <span className="font-bold text-white">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product.id, 1)} className="text-slate-400 hover:text-white">+</button>
                      </div>
                      <button onClick={() => removeFromCart(item.product.id)} className="p-1 text-slate-400 hover:text-rose-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-xs text-slate-400">Your cart is currently empty.</p>
              </div>
            )}

            {/* Coupon Code Section */}
            {cartItems.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/10">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon (Try PCBUILD5 or NVIDIA10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl glass-input text-xs uppercase"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-slate-200 border border-slate-700"
                  >
                    Apply
                  </button>
                </form>
                {couponMsg && (
                  <p className="text-[10px] font-bold text-cyan-400 mt-1.5 font-mono">{couponMsg}</p>
                )}
              </div>
            )}
          </div>

          {/* Pricing Summary & Checkout Button */}
          {cartItems.length > 0 && (
            <div className="pt-6 border-t border-white/10 space-y-3">
              <div className="space-y-1.5 text-xs text-slate-300 font-mono">
                <div className="flex justify-between"><span>Subtotal</span> <span className="font-semibold text-white">₹{subtotal.toLocaleString('en-IN')}</span></div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-cyan-400"><span>Coupon Discount</span> <span>- ₹{discountAmount.toLocaleString('en-IN')}</span></div>
                )}
                <div className="flex justify-between"><span>GST (18%)</span> <span className="font-semibold text-white">₹{gstAmount.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between"><span>Shipping</span> <span className="font-semibold text-cyan-400">{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span></div>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-between items-center">
                <span className="text-sm font-bold text-white font-sans">Grand Total</span>
                <span className="text-xl font-black text-cyan-400 font-mono">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>

              <button
                onClick={() => { onClose(); onProceedToCheckout(); }}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider hover:shadow-glow-cyan transition-all shadow-glow flex items-center justify-center space-x-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
