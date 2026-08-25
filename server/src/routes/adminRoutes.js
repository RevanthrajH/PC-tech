const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');
const {
  getDashboardStats,
  getAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  bulkImportProducts,
  exportAdminProducts,
  getAdminOrders,
  getAdminOrderById,
  updateOrderStatus,
  verifyAdminDeliveryOtp,
  getAdminCustomers,
  getAdminCustomerById,
  updateCustomerStatus,
  deleteCustomer,
  resetCustomerPassword,
  getAdminInventory,
  updateStockLevel,
  aiBusinessAdvisorChat,
  getAIBusinessInsights,
  getAdminAnalytics,
  getAdminCoupons,
  createAdminCoupon,
  deleteAdminCoupon,
  getAdminReviews,
  updateReviewStatus,
  deleteAdminReview,
  getAdminNotifications,
  markNotificationsRead,
  getAdminReports,
  getAdminSettings,
  updateAdminSettings,
  getAdminAuditLogs
} = require('../controllers/adminController');

// All admin routes require valid JWT + Admin Role
router.use(authenticateToken, requireAdmin);

// Real-Time Dashboard
router.get('/stats', getDashboardStats);

// Product Management
router.get('/products', getAdminProducts);
router.post('/products', createAdminProduct);
router.put('/products/:id', updateAdminProduct);
router.delete('/products/:id', deleteAdminProduct);
router.post('/products/bulk-import', bulkImportProducts);
router.get('/products/export', exportAdminProducts);

// Orders Management
router.get('/orders', getAdminOrders);
router.get('/orders/:id', getAdminOrderById);
router.put('/orders/:id/status', updateOrderStatus);
router.post('/orders/:id/delivery/verify', verifyAdminDeliveryOtp);

// Customers Management
router.get('/customers', getAdminCustomers);
router.get('/customers/:id', getAdminCustomerById);
router.put('/customers/:id/status', updateCustomerStatus);
router.delete('/customers/:id', deleteCustomer);
router.post('/customers/:id/reset-password', resetCustomerPassword);

// Inventory Management
router.get('/inventory', getAdminInventory);
router.put('/inventory/:productId', updateStockLevel);

// AI Business Advisor & AI Suite
router.post('/ai/chat', aiBusinessAdvisorChat);
router.get('/ai/insights', getAIBusinessInsights);

// Analytics
router.get('/analytics', getAdminAnalytics);

// Coupons
router.get('/coupons', getAdminCoupons);
router.post('/coupons', createAdminCoupon);
router.delete('/coupons/:id', deleteAdminCoupon);

// Reviews
router.get('/reviews', getAdminReviews);
router.put('/reviews/:id/status', updateReviewStatus);
router.delete('/reviews/:id', deleteAdminReview);

// Notifications
router.get('/notifications', getAdminNotifications);
router.put('/notifications/mark-read', markNotificationsRead);

// Reports
router.get('/reports', getAdminReports);

// System Settings & Audit Logs
router.get('/settings', getAdminSettings);
router.put('/settings', updateAdminSettings);
router.get('/audit-logs', getAdminAuditLogs);

// ==================================================
// SALES, CONSULTATIONS & PRE-BUILTS MANAGEMENT
// ==================================================
const {
  getAdminConsultations,
  getAdminConsultationById,
  updateAdminConsultation,
  convertToOrder,
  getAdminPreOrders,
  updateAdminPreOrderStatus,
  getAdminPreBuilts,
  createAdminPreBuilt,
  updateAdminPreBuilt,
  deleteAdminPreBuilt,
  getConsultationAnalytics
} = require('../controllers/adminConsultationController');

// Consultations & Call Scheduling
router.get('/consultations', getAdminConsultations);
router.get('/consultations/:id', getAdminConsultationById);
router.put('/consultations/:id', updateAdminConsultation);
router.post('/consultations/:id/convert-to-order', convertToOrder);

// Pre-Orders
router.get('/pre-orders', getAdminPreOrders);
router.put('/pre-orders/:id/status', updateAdminPreOrderStatus);

// Pre-Built PCs CRUD
router.get('/pre-builts', getAdminPreBuilts);
router.post('/pre-builts', createAdminPreBuilt);
router.put('/pre-builts/:id', updateAdminPreBuilt);
router.delete('/pre-builts/:id', deleteAdminPreBuilt);

// Consultation & Telemetry Analytics
router.get('/consultation-analytics', getConsultationAnalytics);

module.exports = router;
