const express = require('express');
const router = express.Router();

const {
  register,
  verifyEmail,
  login,
  resendVerification,
  logout,
  refresh,
  forgotPassword,
  resetPassword
} = require('../controllers/authController');

const {
  getProfile,
  updateProfile,
  getActivityLogs,
  getUserSessions,
  revokeSession
} = require('../controllers/userController');

const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

const { evaluateCompatibility, saveCustomBuild, getSavedBuilds } = require('../controllers/builderController');
const { getRecommendation, processNaturalQuery } = require('../controllers/aiController');
const {
  createOrder,
  getUserOrders,
  getOrderById,
  getOrderTracking,
  verifyDeliveryOtp,
  updateOrderLocation
} = require('../controllers/orderController');
const { getCart, addToCart, updateCartItem, removeFromCart, clearCart, syncCart } = require('../controllers/cartController');
const { getDashboardStats, updateOrderStatus } = require('../controllers/adminController');
const { authenticateToken, requireAdmin, resendVerificationRateLimiter } = require('../middleware/authMiddleware');
const {
  validateRequestBody,
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema
} = require('../middleware/validation');

// ==================================================
// AUTHENTICATION & USER MANAGEMENT ENDPOINTS
// ==================================================
router.post('/auth/register', validateRequestBody(registerSchema), register);
router.get('/auth/verify-email', verifyEmail);
router.post('/auth/resend-verification', resendVerificationRateLimiter, resendVerification);
router.post('/auth/login', validateRequestBody(loginSchema), login);
router.post('/auth/logout', authenticateToken, logout);
router.post('/auth/refresh', validateRequestBody(refreshTokenSchema), refresh);
router.post('/auth/forgot-password', validateRequestBody(forgotPasswordSchema), forgotPassword);
router.post('/auth/reset-password', validateRequestBody(resetPasswordSchema), resetPassword);

// User Profile & Security Endpoints
router.get('/user/profile', authenticateToken, getProfile);
router.put('/user/profile', authenticateToken, validateRequestBody(updateProfileSchema), updateProfile);
router.get('/user/activity', authenticateToken, getActivityLogs);
router.get('/user/sessions', authenticateToken, getUserSessions);
router.delete('/user/sessions/:id', authenticateToken, revokeSession);

// Backward Compatibility route alias
router.get('/auth/profile', authenticateToken, getProfile);

// ==================================================
// PRODUCT ENDPOINTS
// ==================================================
router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.post('/products', authenticateToken, requireAdmin, createProduct);
router.put('/products/:id', authenticateToken, requireAdmin, updateProduct);
router.delete('/products/:id', authenticateToken, requireAdmin, deleteProduct);

// ==================================================
// BUILDER & COMPATIBILITY ENDPOINTS
// ==================================================
router.post('/builder/compatibility', evaluateCompatibility);
router.post('/builder/save', authenticateToken, saveCustomBuild);
router.get('/builder/saved', authenticateToken, getSavedBuilds);

// ==================================================
// AI ENGINE & ASSISTANT ENDPOINTS (OLLAMA & CATALOG)
// ==================================================
const aiRoutes = require('./aiRoutes');
router.use('/ai', aiRoutes);
router.post('/ai/recommend', getRecommendation);
router.post('/ai/query', processNaturalQuery);


// ==================================================
// ORDER & FULFILLMENT TRACKING ENDPOINTS
// ==================================================
router.post('/orders', createOrder);
router.get('/orders', authenticateToken, getUserOrders);
router.get('/orders/:id', getOrderById);
router.get('/orders/:id/tracking', getOrderTracking);
router.post('/orders/:id/delivery/verify', verifyDeliveryOtp);
router.post('/orders/:id/location', updateOrderLocation);

// ==================================================
// CART ENDPOINTS (PostgreSQL Persistence)
// ==================================================
router.get('/cart', getCart);
router.post('/cart/items', addToCart);
router.put('/cart/items/:id', updateCartItem);
router.delete('/cart/items/:id', removeFromCart);
router.delete('/cart', clearCart);
router.post('/cart/sync', syncCart);

// ==================================================
// PC CONSULTATION & PRE-BUILT RECOMMENDATIONS
// ==================================================
const {
  submitRequirements,
  getRequirementById,
  requestConsultationCall,
  createPreOrder,
  getPreBuilts,
  getPreBuiltById,
  getUserConsultations,
  getUserPreOrders
} = require('../controllers/consultationController');

// Optional auth helper to attach user if token present without throwing 401
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authenticateToken(req, res, next);
  }
  next();
};

router.post('/consultation/submit-requirements', optionalAuth, submitRequirements);
router.get('/consultation/requirements/:id', getRequirementById);
router.post('/consultation/request-call', optionalAuth, requestConsultationCall);
router.post('/consultation/pre-order', optionalAuth, createPreOrder);
router.get('/consultation/my-consultations', authenticateToken, getUserConsultations);
router.get('/consultation/my-pre-orders', authenticateToken, getUserPreOrders);

router.get('/pre-builts', getPreBuilts);
router.get('/pre-builts/:id', getPreBuiltById);

const adminRoutes = require('./adminRoutes');

// ==================================================
// ADMIN ENDPOINTS
// ==================================================
router.get('/admin/stats', authenticateToken, requireAdmin, getDashboardStats);
router.put('/admin/orders/:id/status', authenticateToken, requireAdmin, updateOrderStatus);
router.use('/admin', adminRoutes);

module.exports = router;
