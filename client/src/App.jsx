import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import AuthModal from './components/auth/AuthModal';
import ResetPasswordModal from './components/auth/ResetPasswordModal';
import VoiceAssistantModal from './components/ai/VoiceAssistantModal';
import CartDrawer from './components/cart/CartDrawer';
import CompareModal from './components/products/CompareModal';

import HomePage from './components/home/HomePage';
import PCBuilderPage from './components/builder/PCBuilderPage';
import AIAdvisorPage from './components/ai/AIAdvisorPage';
import ProductsPage from './components/products/ProductsPage';
import SupportPage from './components/support/SupportPage';
import CheckoutPage from './components/cart/CheckoutPage';
import OrderTrackingPage from './components/orders/OrderTrackingPage';
import MyOrdersPage from './components/orders/MyOrdersPage';
import AdminPage from './components/admin/AdminPage';
import ProfilePage from './components/profile/ProfilePage';
import WishlistPage from './components/profile/WishlistPage';
import ConsultationWizard from './components/consultation/ConsultationWizard';
import PreBuiltCatalogPage from './components/consultation/PreBuiltCatalogPage';

// Email Verification & Auth Pages
import RegisterPage from './components/auth/RegisterPage';
import LoginPage from './components/auth/LoginPage';
import VerifySuccessPage from './components/auth/VerifySuccessPage';
import VerifyFailedPage from './components/auth/VerifyFailedPage';
import ResendVerificationPage from './components/auth/ResendVerificationPage';

import { AuthProvider, useAuth } from './context/AuthContext';
import { BuilderProvider } from './context/BuilderContext';
import { CartProvider } from './context/CartContext';
import { AIProvider } from './context/AIContext';

// Helper: Map URL pathname to internal activeTab
const pathToTab = (pathname) => {
  const cleanPath = (pathname || window.location.pathname || '/').toLowerCase().replace(/\/$/, '') || '/';

  if (cleanPath === '/' || cleanPath === '/home' || cleanPath === '/service' || cleanPath === '/services') {
    return 'home';
  }
  if (cleanPath === '/consultation' || cleanPath === '/pc-consultation' || cleanPath === '/build-pc' || cleanPath === '/build-your-pc') {
    return 'consultation';
  }
  if (cleanPath === '/pre-builts' || cleanPath === '/prebuilt-pcs' || cleanPath === '/prebuilts') {
    return 'pre-builts';
  }
  if (cleanPath === '/shop' || cleanPath === '/products' || cleanPath.startsWith('/product/') || cleanPath.startsWith('/products/')) {
    return 'products';
  }
  if (cleanPath === '/builder' || cleanPath === '/pc-builder') {
    return 'builder';
  }
  if (cleanPath === '/ai-advisor' || cleanPath === '/ai') {
    return 'ai-advisor';
  }
  if (cleanPath === '/support' || cleanPath === '/contact') {
    return 'support';
  }
  if (cleanPath === '/checkout') {
    return 'checkout';
  }
  if (cleanPath === '/order-tracking' || cleanPath.startsWith('/order-tracking/')) {
    return 'order-tracking';
  }
  if (cleanPath === '/orders' || cleanPath === '/my-orders' || cleanPath.startsWith('/orders/')) {
    return 'orders';
  }
  if (cleanPath === '/admin') {
    return 'admin';
  }
  if (cleanPath === '/profile') {
    return 'profile';
  }
  if (cleanPath === '/wishlist') {
    return 'wishlist';
  }
  if (cleanPath === '/cart') {
    return 'cart';
  }
  if (cleanPath === '/register') {
    return 'register';
  }
  if (cleanPath === '/login') {
    return 'login';
  }
  if (cleanPath === '/verify-success') {
    return 'verify-success';
  }
  if (cleanPath === '/verify-failed') {
    return 'verify-failed';
  }
  if (cleanPath === '/resend-verification') {
    return 'resend-verification';
  }
  return 'home';
};

// Helper: Map internal activeTab to default URL pathname
const tabToPath = (tab) => {
  switch (tab) {
    case 'home':
      return '/';
    case 'consultation':
      return '/consultation';
    case 'pre-builts':
      return '/pre-builts';
    case 'products':
      return '/products';
    case 'builder':
      return '/builder';
    case 'ai-advisor':
      return '/ai-advisor';
    case 'support':
      return '/support';
    case 'checkout':
      return '/checkout';
    case 'orders':
      return '/orders';
    case 'order-tracking':
      return '/order-tracking';
    case 'admin':
      return '/admin';
    case 'profile':
      return '/profile';
    case 'wishlist':
      return '/wishlist';
    case 'cart':
      return '/cart';
    case 'register':
      return '/register';
    case 'login':
      return '/login';
    case 'verify-success':
      return '/verify-success';
    case 'verify-failed':
      return '/verify-failed';
    case 'resend-verification':
      return '/resend-verification';
    default:
      return '/';
  }
};

function AppContent() {
  // 1. Initialize activeTab based on current URL path
  const [activeTab, setActiveTabState] = useState(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.get('token') || window.location.pathname.includes('/verify-email')) {
        return 'home'; // Let verification useEffect handle it
      }
      const initialTab = pathToTab(window.location.pathname);
      return initialTab === 'cart' ? 'products' : initialTab;
    }
    return 'home';
  });

  const [products, setProducts] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname.toLowerCase().replace(/\/$/, '') === '/cart';
    }
    return false;
  });
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [comparedProducts, setComparedProducts] = useState([]);
  const [lastOrder, setLastOrder] = useState(null);
  
  // Password Reset Modal State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetToken, setResetToken] = useState('');

  // Email Verification State
  const [verificationMessage, setVerificationMessage] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const { openAuthModal } = useAuth();

  // Synchronized navigation updater
  const changeTab = useCallback((newTab, customPath) => {
    if (newTab === 'cart') {
      setIsCartOpen(true);
      if (window.location.pathname !== '/cart') {
        window.history.pushState({ tab: 'cart' }, '', '/cart');
      }
      return;
    }

    setActiveTabState(newTab);

    if (typeof window !== 'undefined') {
      const targetPath = customPath || tabToPath(newTab);
      const currentMapped = pathToTab(window.location.pathname);

      // Only push new history entry if current path doesn't already map to this tab
      if (currentMapped !== newTab || window.location.pathname === '/cart') {
        window.history.pushState({ tab: newTab }, '', targetPath);
      }
    }
  }, []);

  // Listen to browser Back/Forward navigation (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const currentPath = window.location.pathname;
      const detectedTab = pathToTab(currentPath);

      if (detectedTab === 'cart') {
        setIsCartOpen(true);
      } else {
        setIsCartOpen(false);
        setActiveTabState(detectedTab);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Fetch product hardware database
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('/api/products');
        setProducts(res.data.products || []);
      } catch (err) {
        console.error('Failed to load products', err);
      }
    };
    fetchProducts();
  }, []);

  // Automatically detect and handle Email Verification links in URL
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const token = searchParams.get('token');
    const path = window.location.pathname;

    if (token || path.includes('/verify-email')) {
      if (token) {
        setIsVerifying(true);
        axios
          .get(`/api/auth/verify-email?token=${token}`)
          .then((res) => {
            if (res.data.status === 'SUCCESS' || res.status === 200) {
              setVerificationMessage(res.data.message || 'Email verified successfully!');
              changeTab('verify-success');
            } else {
              setVerificationError(res.data.message || 'Invalid or expired verification token.');
              changeTab('verify-failed');
            }
          })
          .catch((err) => {
            const msg = err.response?.data?.message || 'Invalid or expired verification token.';
            setVerificationError(msg);
            changeTab('verify-failed');
          })
          .finally(() => {
            setIsVerifying(false);
            // Clean URL query parameter without page reload
            window.history.replaceState({}, document.title, window.location.pathname);
          });
      } else {
        changeTab('verify-failed');
      }
    }
  }, [changeTab]);

  const handleOpenResetModal = (token = '') => {
    setResetToken(token);
    setIsResetModalOpen(true);
  };

  const handleToggleCompare = (product) => {
    setComparedProducts(prev => {
      const exists = prev.some(p => p.id === product.id);
      if (exists) return prev.filter(p => p.id !== product.id);
      if (prev.length >= 4) {
        alert("You can compare up to 4 components at once.");
        return prev;
      }
      return [...prev, product];
    });
    setIsCompareOpen(true);
  };

  const handleRemoveFromCompare = (productId) => {
    setComparedProducts(prev => prev.filter(p => p.id !== productId));
  };

  const handleCloseCart = () => {
    setIsCartOpen(false);
    if (window.location.pathname.toLowerCase().replace(/\/$/, '') === '/cart') {
      window.history.pushState({ tab: activeTab }, '', tabToPath(activeTab));
    }
  };

  const handleOpenCart = () => {
    setIsCartOpen(true);
    if (window.location.pathname !== '/cart') {
      window.history.pushState({ tab: 'cart' }, '', '/cart');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#090d16] text-[#f3f4f6] font-sans antialiased selection:bg-cyan-500 selection:text-black">
      
      {/* Top Navbar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={changeTab} 
        onOpenCart={handleOpenCart}
        onOpenCompare={() => setIsCompareOpen(true)}
      />

      {/* Main View Area */}
      <main className="flex-1">
        
        {/* Verification Spinner Loading View */}
        {isVerifying && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin shadow-glow-cyan" />
            <p className="text-slate-300 font-medium text-sm">Verifying your email address...</p>
          </div>
        )}

        {!isVerifying && activeTab === 'home' && (
          <HomePage 
            setActiveTab={changeTab} 
            products={products} 
            onToggleCompare={handleToggleCompare}
            comparedProducts={comparedProducts}
          />
        )}

        {!isVerifying && activeTab === 'consultation' && (
          <ConsultationWizard setActiveTab={changeTab} />
        )}

        {!isVerifying && activeTab === 'pre-builts' && (
          <PreBuiltCatalogPage setActiveTab={changeTab} />
        )}

        {!isVerifying && activeTab === 'builder' && (
          <PCBuilderPage 
            products={products} 
            setActiveTab={changeTab}
            onOpenCompare={handleToggleCompare}
          />
        )}

        {!isVerifying && activeTab === 'ai-advisor' && (
          <AIAdvisorPage setActiveTab={changeTab} />
        )}

        {!isVerifying && activeTab === 'products' && (
          <ProductsPage 
            products={products} 
            onToggleCompare={handleToggleCompare}
            comparedProducts={comparedProducts}
          />
        )}

        {!isVerifying && activeTab === 'support' && (
          <SupportPage />
        )}

        {!isVerifying && activeTab === 'checkout' && (
          <CheckoutPage setActiveTab={changeTab} setLastOrder={setLastOrder} />
        )}

        {!isVerifying && activeTab === 'orders' && (
          <MyOrdersPage
            setActiveTab={changeTab}
            onSelectOrder={(order) => setLastOrder(order)}
          />
        )}

        {!isVerifying && activeTab === 'order-tracking' && (
          <OrderTrackingPage order={lastOrder} setActiveTab={changeTab} />
        )}

        {!isVerifying && activeTab === 'admin' && (
          <AdminPage products={products} />
        )}

        {!isVerifying && activeTab === 'profile' && (
          <ProfilePage setActiveTab={changeTab} />
        )}

        {!isVerifying && activeTab === 'wishlist' && (
          <WishlistPage />
        )}

        {/* Dedicated Email Verification Pages */}
        {!isVerifying && activeTab === 'register' && (
          <RegisterPage 
            onSwitchToLogin={() => changeTab('login')}
            onSwitchToResend={() => changeTab('resend-verification')}
          />
        )}

        {!isVerifying && activeTab === 'login' && (
          <LoginPage 
            onLoginSuccess={() => changeTab('home')}
            onSwitchToRegister={() => changeTab('register')}
            onSwitchToResend={() => changeTab('resend-verification')}
            onOpenResetModal={() => handleOpenResetModal('')}
          />
        )}

        {!isVerifying && activeTab === 'verify-success' && (
          <VerifySuccessPage 
            message={verificationMessage}
            onGoToLogin={() => {
              openAuthModal('login');
              changeTab('home');
            }}
          />
        )}

        {!isVerifying && activeTab === 'verify-failed' && (
          <VerifyFailedPage 
            errorReason={verificationError}
            onResendClick={() => changeTab('resend-verification')}
            onBackToHome={() => changeTab('home')}
          />
        )}

        {!isVerifying && activeTab === 'resend-verification' && (
          <ResendVerificationPage 
            onBackToLogin={() => {
              openAuthModal('login');
              changeTab('home');
            }}
          />
        )}
      </main>

      {/* Modals & Drawers */}
      <AuthModal onOpenResetModal={handleOpenResetModal} />
      <ResetPasswordModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        initialToken={resetToken}
      />
      <VoiceAssistantModal setActiveTab={changeTab} />
      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={handleCloseCart} 
        onProceedToCheckout={() => changeTab('checkout')}
      />
      {isCompareOpen && (
        <CompareModal 
          comparedProducts={comparedProducts}
          onRemoveFromCompare={handleRemoveFromCompare}
          onClose={() => setIsCompareOpen(false)}
        />
      )}

      {/* Footer */}
      <Footer setActiveTab={changeTab} />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BuilderProvider>
        <CartProvider>
          <AIProvider>
            <AppContent />
          </AIProvider>
        </CartProvider>
      </BuilderProvider>
    </AuthProvider>
  );
}
