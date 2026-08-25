import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to inject JWT Access Token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('pctech_admin_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token expiry / 401 / 403
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined' && error.response) {
      if (error.response.status === 401 && window.location.pathname !== '/login') {
        localStorage.removeItem('pctech_admin_token');
        localStorage.removeItem('pctech_admin_user');
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

// Admin API Module Calls
export const AdminService = {
  // Auth
  login: (credentials: any) => api.post('/auth/login', credentials),
  forgotPassword: (data: any) => api.post('/auth/forgot-password', data),
  resetPassword: (data: any) => api.post('/auth/reset-password', data),

  // Dashboard Stats
  getDashboardStats: () => api.get('/admin/stats'),

  // Products
  getProducts: (params?: any) => api.get('/admin/products', { params }),
  createProduct: (data: any) => api.post('/admin/products', data),
  updateProduct: (id: string, data: any) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id: string) => api.delete(`/admin/products/${id}`),
  bulkImportProducts: (products: any[]) => api.post('/admin/products/bulk-import', { products }),
  exportProducts: () => api.get('/admin/products/export'),

  // Orders
  getOrders: (params?: any) => api.get('/admin/orders', { params }),
  getOrderById: (id: string) => api.get(`/admin/orders/${id}`),
  updateOrderStatus: (id: string, data: any) => api.put(`/admin/orders/${id}/status`, data),
  verifyDeliveryOtp: (id: string, otp: string) => api.post(`/admin/orders/${id}/delivery/verify`, { otp }),

  // Customers
  getCustomers: (params?: any) => api.get('/admin/customers', { params }),
  getCustomerById: (id: string) => api.get(`/admin/customers/${id}`),
  updateCustomerStatus: (id: string, status: string) => api.put(`/admin/customers/${id}/status`, { status }),
  deleteCustomer: (id: string) => api.delete(`/admin/customers/${id}`),
  resetCustomerPassword: (id: string, newPassword?: string) => api.post(`/admin/customers/${id}/reset-password`, { newPassword }),

  // Inventory
  getInventory: () => api.get('/admin/inventory'),
  updateStock: (productId: string, newStock: number) => api.put(`/admin/inventory/${productId}`, { newStock }),

  // AI Advisor
  chatAIAdvisor: (message: string) => api.post('/admin/ai/chat', { message }),
  getAIInsights: () => api.get('/admin/ai/insights'),

  // Analytics
  getAnalytics: () => api.get('/admin/analytics'),

  // Coupons
  getCoupons: () => api.get('/admin/coupons'),
  createCoupon: (data: any) => api.post('/admin/coupons', data),
  deleteCoupon: (id: string) => api.delete(`/admin/coupons/${id}`),

  // Reviews
  getReviews: () => api.get('/admin/reviews'),
  updateReviewStatus: (id: string, status: string) => api.put(`/admin/reviews/${id}/status`, { status }),
  deleteReview: (id: string) => api.delete(`/admin/reviews/${id}`),

  // Notifications & Reports & Settings
  getNotifications: () => api.get('/admin/notifications'),
  markNotificationsRead: () => api.put('/admin/notifications/mark-read'),
  getReports: () => api.get('/admin/reports'),
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (settings: any) => api.put('/admin/settings', settings),
  getAuditLogs: () => api.get('/admin/audit-logs'),

  // Sales & Consultations
  getConsultations: (params?: any) => api.get('/admin/consultations', { params }),
  getConsultationById: (id: string) => api.get(`/admin/consultations/${id}`),
  updateConsultation: (id: string, data: any) => api.put(`/admin/consultations/${id}`, data),
  convertConsultationToOrder: (id: string, data: any) => api.post(`/admin/consultations/${id}/convert-to-order`, data),

  // Pre-Orders
  getPreOrders: (params?: any) => api.get('/admin/pre-orders', { params }),
  updatePreOrderStatus: (id: string, data: any) => api.put(`/admin/pre-orders/${id}/status`, data),

  // Pre-Built PCs CRUD
  getPreBuilts: () => api.get('/admin/pre-builts'),
  createPreBuilt: (data: any) => api.post('/admin/pre-builts', data),
  updatePreBuilt: (id: string, data: any) => api.put(`/admin/pre-builts/${id}`, data),
  deletePreBuilt: (id: string) => api.delete(`/admin/pre-builts/${id}`),

  // Consultation Telemetry Analytics
  getConsultationAnalytics: () => api.get('/admin/consultation-analytics')
};
