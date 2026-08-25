import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('pc_builder_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('pc_builder_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);

  // Load guest or authenticated cart from PostgreSQL database on mount
  useEffect(() => {
    const fetchDbCart = async () => {
      try {
        const token = localStorage.getItem('pc_builder_token');
        const headers = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        let guestId = localStorage.getItem('pc_builder_guest_id');
        if (!guestId) {
          guestId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          localStorage.setItem('pc_builder_guest_id', guestId);
        }
        headers['x-guest-session-id'] = guestId;

        const res = await axios.get('/api/cart', { headers });
        if (res.data && res.data.items && res.data.items.length > 0) {
          const formatted = res.data.items.map(item => ({
            id: item.id,
            product: item.product,
            quantity: item.quantity,
            type: 'single'
          }));
          setCartItems(formatted);
        }
      } catch (err) {
        console.warn('Failed to load cart from PostgreSQL backend, fallback to local storage:', err.message);
      }
    };

    fetchDbCart();
  }, []);

  // Sync to local storage for instant offline / cache fallback
  useEffect(() => {
    localStorage.setItem('pc_builder_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('pc_builder_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = async (product, quantity = 1) => {
    // 1. Optimistic UI state update
    setCartItems(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }
      return [...prev, { product, quantity, type: 'single' }];
    });

    // 2. Persist to PostgreSQL via Backend API
    try {
      const token = localStorage.getItem('pc_builder_token');
      const guestId = localStorage.getItem('pc_builder_guest_id');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      if (guestId) headers['x-guest-session-id'] = guestId;

      await axios.post('/api/cart/items', { productId: product.id, quantity }, { headers });
    } catch (err) {
      console.warn('PostgreSQL cart persistence note:', err.message);
    }
  };

  const addCustomBuildToCart = (buildComponents, buildName = 'Custom AI Build') => {
    const componentsList = Object.values(buildComponents).filter(Boolean);
    if (componentsList.length === 0) return;

    const totalPrice = componentsList.reduce((sum, item) => sum + (Number(item.price) || 0), 0);

    const buildPackage = {
      product: {
        id: `build-${Date.now()}`,
        name: buildName,
        category: 'Custom PC Package',
        price: totalPrice,
        image: componentsList[0]?.image || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500',
        specs: JSON.stringify({ itemCount: componentsList.length, componentsList })
      },
      quantity: 1,
      type: 'build'
    };

    setCartItems(prev => [...prev, buildPackage]);

    // Also add individual components to PostgreSQL cart
    componentsList.forEach(comp => {
      addToCart(comp, 1);
    });
  };

  const removeFromCart = async (productId) => {
    const targetItem = cartItems.find(item => item.product.id === productId);
    setCartItems(prev => prev.filter(item => item.product.id !== productId));

    if (targetItem && targetItem.id) {
      try {
        const token = localStorage.getItem('pc_builder_token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        await axios.delete(`/api/cart/items/${targetItem.id}`, { headers });
      } catch (err) {
        console.warn('Cart item DB delete note:', err.message);
      }
    }
  };

  const updateQuantity = async (productId, delta) => {
    setCartItems(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean));

    const targetItem = cartItems.find(item => item.product.id === productId);
    if (targetItem && targetItem.id) {
      try {
        const token = localStorage.getItem('pc_builder_token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const newQty = targetItem.quantity + delta;
        if (newQty > 0) {
          await axios.put(`/api/cart/items/${targetItem.id}`, { quantity: newQty }, { headers });
        } else {
          await axios.delete(`/api/cart/items/${targetItem.id}`, { headers });
        }
      } catch (err) {
        console.warn('Cart item DB update note:', err.message);
      }
    }
  };

  const clearCart = async () => {
    setCartItems([]);
    setCouponCode('');
    setDiscountPercent(0);

    try {
      const token = localStorage.getItem('pc_builder_token');
      const guestId = localStorage.getItem('pc_builder_guest_id');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      if (guestId) headers['x-guest-session-id'] = guestId;

      await axios.delete('/api/cart', { headers });
    } catch (err) {
      console.warn('Cart clear DB note:', err.message);
    }
  };

  const applyCoupon = (code) => {
    const upper = code.toUpperCase();
    if (upper === 'PCBUILD5') {
      setCouponCode('PCBUILD5');
      setDiscountPercent(5);
      return { success: true, message: '5% Discount applied successfully!' };
    } else if (upper === 'NVIDIA10') {
      setCouponCode('NVIDIA10');
      setDiscountPercent(10);
      return { success: true, message: '10% NVIDIA Special Discount applied!' };
    } else {
      return { success: false, message: 'Invalid coupon code. Try PCBUILD5 or NVIDIA10' };
    }
  };

  const toggleWishlist = (product) => {
    setWishlist(prev => {
      const exists = prev.some(item => item.id === product.id);
      if (exists) return prev.filter(item => item.id !== product.id);
      return [...prev, product];
    });
  };

  const isInWishlist = (productId) => wishlist.some(item => item.id === productId);

  // Financial Calculations
  const subtotal = cartItems.reduce((sum, item) => sum + (Number(item.product.price) * item.quantity), 0);
  const discountAmount = (subtotal * discountPercent) / 100;
  const gstAmount = Math.round((subtotal - discountAmount) * 0.18); // 18% GST standard
  const shippingFee = subtotal > 50000 || subtotal === 0 ? 0 : 499;
  const grandTotal = subtotal - discountAmount + gstAmount + shippingFee;

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      addCustomBuildToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      couponCode,
      discountPercent,
      applyCoupon,
      subtotal,
      discountAmount,
      gstAmount,
      shippingFee,
      grandTotal,
      wishlist,
      toggleWishlist,
      isInWishlist
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
