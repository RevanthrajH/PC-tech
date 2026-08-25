export type Role = 'USER' | 'ADMIN';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  profileImage?: string;
  emailVerified?: boolean;
}

export interface AuthState {
  user: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export type ProductCategory =
  | 'CPU'
  | 'GPU'
  | 'MOTHERBOARD'
  | 'RAM'
  | 'STORAGE'
  | 'PSU'
  | 'CABINET'
  | 'COOLING'
  | 'MONITOR'
  | 'PERIPHERAL'
  | 'ACCESSORY';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  image: string;
  rating?: number;
  stock: number;
  isFeatured: boolean;
  isTrending: boolean;
  specs: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export type OrderStatus =
  | 'PENDING'
  | 'PLACED'
  | 'ORDER_PLACED'
  | 'ORDER_CONFIRMED'
  | 'PROCESSING'
  | 'PACKED'
  | 'SHIPPED'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURN_REQUESTED'
  | 'RETURNED'
  | 'REFUNDED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING' | 'COD' | 'STRIPE' | 'RAZORPAY';

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  product?: Product;
}

export interface OrderStatusHistory {
  id: string;
  orderId: string;
  status: OrderStatus;
  location?: string;
  message?: string;
  createdAt: string;
  createdBy?: string;
}

export interface Order {
  id: string;
  userId: string;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  shippingAddress: any;
  shippingFullName?: string;
  shippingPhone?: string;
  shippingAddressLine1?: string;
  shippingAddressLine2?: string;
  shippingCity?: string;
  shippingDistrict?: string;
  shippingState?: string;
  shippingCountry?: string;
  shippingPinCode?: string;
  shippingLatitude?: number;
  shippingLongitude?: number;
  estimatedDeliveryDate?: string;
  shippedAt?: string;
  deliveredAt?: string;
  deliveryOtp?: string;
  deliveryNotes?: string;
  createdAt: string;
  updatedAt?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  items?: OrderItem[];
  statusHistory?: OrderStatusHistory[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  emailVerified: boolean;
  createdAt: string;
  profile?: any;
  ordersCount?: number;
  savedBuildsCount?: number;
  reviewsCount?: number;
  totalSpent?: number;
  status?: 'ACTIVE' | 'SUSPENDED' | 'BANNED';
  orders?: Order[];
  savedBuilds?: any[];
  wishlist?: any[];
  reviews?: any[];
  chatHistories?: any[];
}

export interface InventorySummary {
  totalItems: number;
  lowStockCount: number;
  outOfStockCount: number;
  healthyStockCount: number;
}

export interface RestockSuggestion {
  productId: string;
  name: string;
  currentStock: number;
  recommendedRestock: number;
  estimatedCost: number;
}

export interface AISuggestion {
  id: string;
  type: 'RESTOCK' | 'DISCOUNT' | 'PRICING' | 'GENERAL';
  text: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  todayOrdersCount: number;
  monthlyRevenue: number;
  pendingOrdersCount: number;
  cancelledOrdersCount: number;
  profit: number;
  visitors: number;
  returningCustomers: number;
  newUsersToday: number;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FLAT';
  value: number;
  minOrder: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

export interface ProductReview {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user?: { name: string; email: string };
  product?: { id: string; name: string; image: string };
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'LOW_STOCK' | 'ORDER' | 'REVIEW' | 'SYSTEM';
  read: boolean;
  createdAt: string;
}

export type ConsultationStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'CALL_SCHEDULED'
  | 'CALL_COMPLETED'
  | 'FOLLOW_UP_REQUIRED'
  | 'CONVERTED'
  | 'NOT_INTERESTED'
  | 'CANCELLED';

export interface PCRequirement {
  id: string;
  userId?: string;
  sessionId?: string;
  purpose: string;
  workload?: string;
  targetGames?: string[];
  targetSoftware?: string[];
  resolution?: string;
  performanceLevel?: string;
  streamingRequirement?: string;
  studyField?: string;
  monitorCount?: number;
  creationType?: string[];
  dataScienceWorkload?: string[];
  ramRequirement?: string;
  storageRequirement?: string;
  cpuPreference?: string;
  gpuPreference?: string;
  budget: number;
  upgradePlans?: string[];
  purchaseTimeframe?: string;
  selectedBuildId?: string;
  rawAnswers?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface ConsultationRequest {
  id: string;
  userId?: string;
  requirementId?: string;
  selectedBuildId?: string;
  name: string;
  phone: string;
  email: string;
  preferredContactTime?: string;
  callPreference: 'CALL' | 'WHATSAPP' | 'PHONE_CONSULTATION';
  status: ConsultationStatus;
  internalNotes?: string;
  salesNotes?: string;
  recommendedBuild?: string;
  finalQuote?: number;
  followUpDate?: string;
  customerNotes?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: Role;
  };
  requirement?: PCRequirement;
}

export interface PreBuiltPC {
  id: string;
  name: string;
  category: string;
  description: string;
  purpose: string;
  components: Record<string, any>;
  totalPrice: number;
  discountPrice?: number;
  warranty: string;
  stock: number;
  status: 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK';
  images?: string[];
  performanceTags?: string[];
  recommendedWorkloads?: string[];
  recommendedSoftware?: string[];
  isFeatured: boolean;
  rating: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PreOrder {
  id: string;
  userId?: string;
  requirementId?: string;
  preBuiltId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  buildSnapshot: Record<string, any>;
  totalAmount: number;
  paymentStatus: 'PENDING' | 'PREORDER_PAID' | 'PAYMENT_PENDING' | 'REFUNDED';
  orderStatus: 'PREORDER_REQUESTED' | 'CONFIRMED' | 'CANCELLED' | 'CONVERTED_TO_ORDER';
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  preBuilt?: PreBuiltPC;
  requirement?: PCRequirement;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface ConsultationAnalytics {
  totalRequirementsCount: number;
  totalConsultationRequests: number;
  totalPreOrders: number;
  convertedCount: number;
  conversionRate: number;
  purposeDistribution: { name: string; count: number }[];
  budgetDistribution: { range: string; count: number }[];
  topGames: { name: string; count: number }[];
  topSoftware: { name: string; count: number }[];
  ramDistribution: { ram: string; count: number }[];
  storageDistribution: { storage: string; count: number }[];
  gpuPreferences: { brand: string; count: number }[];
  cpuPreferences: { brand: string; count: number }[];
  timeframeDistribution: { timeframe: string; count: number }[];
  consultationStatusDistribution: { status: string; count: number }[];
}

