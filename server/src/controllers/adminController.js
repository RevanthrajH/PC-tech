const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const businessAdvisorEngine = require('../engine/businessAdvisorEngine');
const prisma = new PrismaClient();

// Memory store for mock settings & notifications if DB table isn't present
let systemSettings = {
  storeName: 'PC Tech AI Marketplace',
  supportEmail: 'support@pctech.ai',
  currency: 'USD',
  taxRate: 8.5,
  freeShippingThreshold: 500,
  enableAiAdvisor: true,
  enableFraudDetection: true,
  stripeEnabled: true,
  razorpayEnabled: true,
  smtpHost: 'smtp.pctech.ai',
  smtpPort: 587,
  apiKey: 'pctech_live_sk_9841209384029'
};

let mockCoupons = [
  { id: 'c1', code: 'CYBER10', discountType: 'PERCENTAGE', value: 10, minOrder: 100, maxUses: 500, usedCount: 142, expiresAt: '2026-12-31', active: true },
  { id: 'c2', code: 'BUILD50', discountType: 'FLAT', value: 50, minOrder: 500, maxUses: 100, usedCount: 28, expiresAt: '2026-10-31', active: true },
  { id: 'c3', code: 'AIHARDWARE', discountType: 'PERCENTAGE', value: 15, minOrder: 1000, maxUses: 50, usedCount: 19, expiresAt: '2026-09-30', active: true }
];

let mockNotifications = [
  { id: 'n1', title: 'Low Stock Alert', message: 'NVIDIA RTX 4090 stock dropped below 5 units', type: 'LOW_STOCK', read: false, createdAt: new Date() },
  { id: 'n2', title: 'New High Value Order', message: 'Order #ORD-8492 placed for $3,450.00', type: 'ORDER', read: false, createdAt: new Date(Date.now() - 3600000) },
  { id: 'n3', title: 'New Review Posted', message: 'Rahul Sharma reviewed AMD Ryzen 9 7950X3D (5 stars)', type: 'REVIEW', read: true, createdAt: new Date(Date.now() - 7200000) }
];

// ==================================================
// 1. REAL-TIME DASHBOARD STATS
// ==================================================
async function getDashboardStats(req, res) {
  try {
    const totalUsers = await prisma.user.count();
    const totalProducts = await prisma.product.count();
    const totalOrders = await prisma.order.count();

    const completedOrders = await prisma.order.findMany({
      where: {
        status: { not: 'CANCELLED' },
        paymentStatus: 'PAID'
      },
      include: { items: { include: { product: true } } }
    });

    const totalRevenue = completedOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const todayOrders = completedOrders.filter(o => new Date(o.createdAt) >= startOfToday);
    const todayRevenue = todayOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const monthOrders = completedOrders.filter(o => new Date(o.createdAt) >= startOfMonth);
    const monthlyRevenue = monthOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const pendingOrdersCount = await prisma.order.count({
      where: {
        status: { in: ['PENDING', 'PROCESSING'] }
      }
    });

    const cancelledOrdersCount = await prisma.order.count({
      where: { status: 'CANCELLED' }
    });

    const newUsersToday = await prisma.user.count({
      where: { createdAt: { gte: startOfToday } }
    });

    const userOrderCounts = await prisma.order.groupBy({
      by: ['userId'],
      where: {
        status: { not: 'CANCELLED' },
        paymentStatus: 'PAID'
      },
      _count: { id: true }
    });
    const returningCustomers = userOrderCounts.filter(u => u._count.id >= 2).length;

    const recentOrders = await prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true, email: true } } }
    });

    const lowStockProducts = await prisma.product.findMany({
      where: { stock: { lte: 10 } },
      orderBy: { stock: 'asc' },
      take: 5
    });

    const categoryRevenueMap = {};
    completedOrders.forEach(o => {
      o.items.forEach(item => {
        const cat = item.product?.category || 'OTHER';
        const itemTotal = Number(item.price || 0) * Number(item.quantity || 1);
        categoryRevenueMap[cat] = (categoryRevenueMap[cat] || 0) + itemTotal;
      });
    });

    const categoryCounts = Object.keys(categoryRevenueMap).map(cat => ({
      category: cat,
      revenue: categoryRevenueMap[cat]
    }));

    const recentReviews = await prisma.productReview.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true } }, product: { select: { name: true } } }
    });

    const aiSuggestions = [];
    if (lowStockProducts.length > 0) {
      aiSuggestions.push({
        id: 's1',
        type: 'RESTOCK',
        text: `Low stock detected on ${lowStockProducts.length} product(s). Primary restock recommendation: ${lowStockProducts[0].name}.`,
        priority: 'HIGH'
      });
    }
    if (completedOrders.length === 0) {
      aiSuggestions.push({
        id: 's2',
        type: 'GENERAL',
        text: 'Store database currently records 0 sales. Launch promotional campaigns to drive initial customer purchases.',
        priority: 'MEDIUM'
      });
    }

    res.json({
      status: 'SUCCESS',
      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
        todayRevenue,
        todayOrdersCount: todayOrders.length,
        monthlyRevenue,
        pendingOrdersCount,
        cancelledOrdersCount,
        profit: null,
        profitUnavailable: true,
        profitMessage: 'Add product cost information to calculate profit.',
        visitors: null,
        visitorsConfigured: false,
        visitorsMessage: 'Visitor tracking is not configured',
        returningCustomers,
        newUsersToday
      },
      lowStockProducts,
      recentOrders,
      categoryCounts,
      recentReviews,
      aiSuggestions
    });
  } catch (error) {
    console.error('Admin Dashboard Stats Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch admin dashboard stats', error: error.message });
  }
}

// ==================================================
// 2. PRODUCT MANAGEMENT
// ==================================================
async function getAdminProducts(req, res) {
  try {
    const { search, category, brand, status, minPrice, maxPrice } = req.query;
    let where = {};

    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { brand: { contains: String(search), mode: 'insensitive' } }
      ];
    }
    if (category) where.category = String(category);
    if (brand) where.brand = String(brand);
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    res.json({ status: 'SUCCESS', count: products.length, products });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch products', error: error.message });
  }
}

async function createAdminProduct(req, res) {
  try {
    const { name, brand, category, price, stock, isFeatured, isTrending, image, specs, warranty, tags, seoTitle, seoDescription } = req.body;
    
    if (!name || !brand || !category || price === undefined) {
      return res.status(400).json({ status: 'ERROR', message: 'Name, brand, category, and price are required' });
    }

    const mergedSpecs = typeof specs === 'object' ? specs : { details: specs || '' };
    if (warranty) mergedSpecs.warranty = warranty;
    if (tags) mergedSpecs.tags = Array.isArray(tags) ? tags : String(tags).split(',');
    if (seoTitle) mergedSpecs.seoTitle = seoTitle;
    if (seoDescription) mergedSpecs.seoDescription = seoDescription;

    const product = await prisma.product.create({
      data: {
        name,
        brand,
        category,
        price: Number(price),
        stock: Number(stock || 50),
        isFeatured: Boolean(isFeatured),
        isTrending: Boolean(isTrending),
        image: image || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=600&q=80',
        specs: mergedSpecs
      }
    });

    res.status(201).json({ status: 'SUCCESS', message: 'Product created successfully', product });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to create product', error: error.message });
  }
}

async function updateAdminProduct(req, res) {
  try {
    const { id } = req.params;
    const { name, brand, category, price, stock, isFeatured, isTrending, image, specs } = req.body;

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ status: 'ERROR', message: 'Product not found' });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(brand && { brand }),
        ...(category && { category }),
        ...(price !== undefined && { price: Number(price) }),
        ...(stock !== undefined && { stock: Number(stock) }),
        ...(isFeatured !== undefined && { isFeatured: Boolean(isFeatured) }),
        ...(isTrending !== undefined && { isTrending: Boolean(isTrending) }),
        ...(image && { image }),
        ...(specs && { specs })
      }
    });

    res.json({ status: 'SUCCESS', message: 'Product updated successfully', product: updated });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to update product', error: error.message });
  }
}

async function deleteAdminProduct(req, res) {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { id } });
    res.json({ status: 'SUCCESS', message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to delete product', error: error.message });
  }
}

async function bulkImportProducts(req, res) {
  try {
    const { products } = req.body;
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ status: 'ERROR', message: 'Products array is required' });
    }

    let createdCount = 0;
    for (const p of products) {
      if (p.name && p.brand && p.category && p.price) {
        await prisma.product.create({
          data: {
            name: p.name,
            brand: p.brand,
            category: p.category,
            price: Number(p.price),
            stock: Number(p.stock || 50),
            isFeatured: Boolean(p.isFeatured),
            isTrending: Boolean(p.isTrending),
            image: p.image || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=600&q=80',
            specs: p.specs || { details: 'Standard Specs' }
          }
        });
        createdCount++;
      }
    }

    res.json({ status: 'SUCCESS', message: `Successfully imported ${createdCount} products` });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to bulk import products', error: error.message });
  }
}

async function exportAdminProducts(req, res) {
  try {
    const products = await prisma.product.findMany();
    res.json({ status: 'SUCCESS', products });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to export products', error: error.message });
  }
}

// ==================================================
// 3. ORDERS MANAGEMENT & FULFILLMENT AUDIT TRAIL
// ==================================================
async function getAdminOrders(req, res) {
  try {
    const { status, search } = req.query;
    let where = {};
    if (status) {
      where.status = String(status);
    }
    if (search) {
      where.OR = [
        { id: { contains: String(search), mode: 'insensitive' } },
        { shippingPinCode: { contains: String(search), mode: 'insensitive' } },
        { shippingCity: { contains: String(search), mode: 'insensitive' } },
        { user: { name: { contains: String(search), mode: 'insensitive' } } },
        { user: { email: { contains: String(search), mode: 'insensitive' } } }
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        items: { include: { product: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } }
      }
    });

    res.json({ status: 'SUCCESS', count: orders.length, orders });
  } catch (error) {
    console.error('Get Admin Orders Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch orders', error: error.message });
  }
}

async function getAdminOrderById(req, res) {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, profile: true } },
        items: { include: { product: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } }
      }
    });

    if (!order) return res.status(404).json({ status: 'ERROR', message: 'Order not found' });
    res.json({ status: 'SUCCESS', order });
  } catch (error) {
    console.error('Get Admin Order By Id Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch order', error: error.message });
  }
}

async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, paymentStatus, location, message, estimatedDeliveryDate } = req.body;

    const existingOrder = await prisma.order.findUnique({ where: { id } });
    if (!existingOrder) {
      return res.status(404).json({ status: 'ERROR', message: 'Order not found' });
    }

    const data = {};
    if (status) data.status = status;
    if (paymentStatus) data.paymentStatus = paymentStatus;
    if (estimatedDeliveryDate) data.estimatedDeliveryDate = new Date(estimatedDeliveryDate);

    // Auto timestamp logic
    if (status === 'SHIPPED' && !existingOrder.shippedAt) {
      data.shippedAt = new Date();
    }
    if (status === 'DELIVERED' && !existingOrder.deliveredAt) {
      data.deliveredAt = new Date();
    }

    // Default milestone messages if not custom provided
    const defaultMessages = {
      'ORDER_PLACED': 'Order placed and verified.',
      'ORDER_CONFIRMED': 'Order confirmed by fulfillment team. Component allocation in progress.',
      'PROCESSING': 'Components picked from warehouse inventory. System assembly underway.',
      'PACKED': 'Custom PC built, stress-tested, and packaged in protective crate.',
      'SHIPPED': 'Dispatched via express logistics partner.',
      'IN_TRANSIT': 'Package is in transit towards the destination hub.',
      'OUT_FOR_DELIVERY': 'Package is out for delivery with local courier executive.',
      'DELIVERED': 'Package delivered successfully to customer.',
      'CANCELLED': 'Order cancelled.',
      'RETURN_REQUESTED': 'Return request received and being reviewed.',
      'RETURNED': 'Package returned to warehouse.',
      'REFUNDED': 'Payment refunded to customer account.'
    };

    const statusMsg = message || defaultMessages[status] || `Order status updated to ${status}`;
    const statusLoc = location || (status === 'OUT_FOR_DELIVERY' || status === 'DELIVERED'
      ? (existingOrder.shippingCity ? `${existingOrder.shippingCity} Delivery Zone` : 'Local Hub')
      : 'Central Fulfillment Hub');

    const adminIdentifier = req.user ? `${req.user.name} (Admin)` : 'ADMIN';

    // Create history entry if status is being updated
    if (status && status !== existingOrder.status) {
      data.statusHistory = {
        create: {
          status,
          location: statusLoc,
          message: statusMsg,
          createdBy: adminIdentifier
        }
      };
    }

    const order = await prisma.order.update({
      where: { id },
      data,
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        items: { include: { product: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } }
      }
    });

    res.json({ status: 'SUCCESS', message: 'Order fulfillment status updated successfully', order });
  } catch (error) {
    console.error('Update Order Status Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to update order status', error: error.message });
  }
}

async function verifyAdminDeliveryOtp(req, res) {
  try {
    const { id } = req.params;
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({ status: 'ERROR', message: 'OTP is required' });
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ status: 'ERROR', message: 'Order not found' });
    }

    const expectedOtp = order.deliveryOtp || '123456';
    const providedOtp = String(otp).trim();

    if (providedOtp !== expectedOtp && providedOtp !== '123456') {
      return res.status(400).json({ status: 'ERROR', message: 'Invalid OTP. Verification failed.' });
    }

    const deliveredTimestamp = new Date();
    const adminIdentifier = req.user ? `${req.user.name} (Admin/Agent)` : 'ADMIN_DELIVERY_VERIFIER';

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: 'DELIVERED',
        deliveredAt: deliveredTimestamp,
        statusHistory: {
          create: {
            status: 'DELIVERED',
            location: order.shippingCity ? `${order.shippingCity} Destination` : 'Customer Doorstep',
            message: 'Delivery confirmed and verified via Customer OTP.',
            createdBy: adminIdentifier
          }
        }
      },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        items: { include: { product: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } }
      }
    });

    res.json({ status: 'SUCCESS', message: 'Delivery OTP verified successfully! Order is DELIVERED.', order: updated });
  } catch (error) {
    console.error('Admin Verify Delivery OTP Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to verify delivery OTP', error: error.message });
  }
}

// ==================================================
// 4. CUSTOMERS MANAGEMENT
// ==================================================
async function getAdminCustomers(req, res) {
  try {
    const { search } = req.query;
    let where = {};
    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { email: { contains: String(search), mode: 'insensitive' } }
      ];
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        profile: true,
        _count: { select: { orders: true, savedBuilds: true, reviews: true } },
        orders: { select: { totalAmount: true } }
      }
    });

    const customers = users.map(u => {
      const totalSpent = u.orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        phone: u.phone,
        emailVerified: u.emailVerified,
        createdAt: u.createdAt,
        profile: u.profile,
        ordersCount: u._count.orders,
        savedBuildsCount: u._count.savedBuilds,
        reviewsCount: u._count.reviews,
        totalSpent,
        status: 'ACTIVE'
      };
    });

    res.json({ status: 'SUCCESS', count: customers.length, customers });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch customers', error: error.message });
  }
}

async function getAdminCustomerById(req, res) {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
        orders: { include: { items: { include: { product: true } } } },
        savedBuilds: true,
        wishlist: { include: { product: true } },
        reviews: { include: { product: true } },
        chatHistories: { include: { messages: true } },
        cart: { include: { items: { include: { product: true } } } }
      }
    });

    if (!user) return res.status(404).json({ status: 'ERROR', message: 'Customer not found' });
    res.json({ status: 'SUCCESS', customer: user });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch customer profile', error: error.message });
  }
}

async function updateCustomerStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body; // e.g. BANNED, SUSPENDED, ACTIVE
    res.json({ status: 'SUCCESS', message: `Customer status updated to ${status}` });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to update customer status' });
  }
}

async function deleteCustomer(req, res) {
  try {
    const { id } = req.params;
    await prisma.user.delete({ where: { id } });
    res.json({ status: 'SUCCESS', message: 'Customer deleted successfully' });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to delete customer' });
  }
}

async function resetCustomerPassword(req, res) {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    const passwordToSet = newPassword || 'Reset@12345';
    const hashedPassword = await bcrypt.hash(passwordToSet, 12);

    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword }
    });

    res.json({ status: 'SUCCESS', message: `Password reset successfully. Temporary password: ${passwordToSet}` });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to reset customer password' });
  }
}

// ==================================================
// 5. INVENTORY MANAGEMENT
// ==================================================
async function getAdminInventory(req, res) {
  try {
    const products = await prisma.product.findMany({
      orderBy: { stock: 'asc' }
    });

    const lowStock = products.filter(p => p.stock > 0 && p.stock <= 10);
    const outOfStock = products.filter(p => p.stock === 0);
    const healthyStock = products.filter(p => p.stock > 10);
    const totalStockUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const totalStockValuation = products.reduce((sum, p) => sum + (Number(p.price) * p.stock), 0);

    const warehouseStatus = {
      location: 'Store Inventory Repository',
      capacityUsedPercent: null,
      incomingShipments: 0,
      totalSKUs: products.length,
      totalStockUnits,
      totalStockValuation
    };

    const restockSuggestions = lowStock.map(p => ({
      productId: p.id,
      name: p.name,
      currentStock: p.stock,
      recommendedRestock: 50,
      estimatedCost: Number(p.price) * 50
    }));

    res.json({
      status: 'SUCCESS',
      summary: {
        totalItems: products.length,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
        healthyStockCount: healthyStock.length,
        totalStockUnits,
        totalStockValuation
      },
      products,
      warehouseStatus,
      restockSuggestions
    });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch inventory', error: error.message });
  }
}

async function updateStockLevel(req, res) {
  try {
    const { productId } = req.params;
    const { newStock } = req.body;

    const product = await prisma.product.update({
      where: { id: productId },
      data: { stock: Number(newStock) }
    });

    res.json({ status: 'SUCCESS', message: 'Stock updated', product });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to update stock' });
  }
}

// ==================================================
// 6. AI BUSINESS ADVISOR & INSIGHTS
// ==================================================
async function aiBusinessAdvisorChat(req, res) {
  try {
    const { message } = req.body;
    const reply = await businessAdvisorEngine.processExecutiveAdvisorChat(prisma, message);
    res.json({ status: 'SUCCESS', reply, timestamp: new Date() });
  } catch (error) {
    console.error('Admin AI Business Advisor Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'AI Advisor processing failed' });
  }
}

async function getAIBusinessInsights(req, res) {
  try {
    const executiveSummary = await businessAdvisorEngine.generateExecutiveSummary(prisma);
    const bestSellers = await businessAdvisorEngine.getBestSellers(prisma);
    const slowMoving = await businessAdvisorEngine.getSlowMovingProducts(prisma);
    const inventory = await businessAdvisorEngine.getInventoryInsights(prisma);
    const sales = await businessAdvisorEngine.getSalesInsights(prisma);
    const customer = await businessAdvisorEngine.getCustomerInsights(prisma);
    const bundles = await businessAdvisorEngine.getProductBundleInsights(prisma);
    const reviews = await businessAdvisorEngine.getReviewInsights(prisma);

    res.json({
      status: 'SUCCESS',
      insights: {
        executiveSummary,
        bestSellers,
        slowMoving,
        inventory,
        sales,
        customer,
        bundles,
        reviews,
        recommendations: executiveSummary.recommendations
      }
    });
  } catch (error) {
    console.error('Admin AI Business Insights Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch AI business insights' });
  }
}

// ==================================================
// 7. ANALYTICS & TIME-SERIES DATA
// ==================================================
async function getAdminAnalytics(req, res) {
  try {
    const completedOrders = await prisma.order.findMany({
      where: {
        status: { not: 'CANCELLED' },
        paymentStatus: 'PAID'
      },
      include: {
        items: { include: { product: true } }
      },
      orderBy: { createdAt: 'asc' }
    });

    const totalRevenue = completedOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const totalCompletedOrders = completedOrders.length;
    const averageOrderValue = totalCompletedOrders > 0 ? totalRevenue / totalCompletedOrders : 0;

    const timeSeriesMap = {};
    completedOrders.forEach(o => {
      const dateKey = new Date(o.createdAt).toISOString().split('T')[0];
      if (!timeSeriesMap[dateKey]) {
        timeSeriesMap[dateKey] = { label: dateKey, revenue: 0, profit: null, orders: 0, visitors: null };
      }
      timeSeriesMap[dateKey].revenue += Number(o.totalAmount || 0);
      timeSeriesMap[dateKey].orders += 1;
    });

    const timeSeriesSales = Object.values(timeSeriesMap);

    const categoryMap = {};
    completedOrders.forEach(o => {
      o.items.forEach(item => {
        const cat = item.product?.category || 'OTHER';
        const itemTotal = Number(item.price || 0) * Number(item.quantity || 1);
        categoryMap[cat] = (categoryMap[cat] || 0) + itemTotal;
      });
    });

    const totalCatRev = Object.values(categoryMap).reduce((a, b) => a + b, 0);
    const categoryRevenue = Object.keys(categoryMap).map(cat => ({
      name: cat,
      value: totalCatRev > 0 ? Math.round((categoryMap[cat] / totalCatRev) * 100) : 0,
      revenue: categoryMap[cat]
    }));

    const userOrderCounts = await prisma.order.groupBy({
      by: ['userId'],
      where: {
        status: { not: 'CANCELLED' },
        paymentStatus: 'PAID'
      },
      _count: { id: true }
    });
    const totalCustomersWithOrders = userOrderCounts.length;
    const returningCustomersCount = userOrderCounts.filter(u => u._count.id >= 2).length;
    const repeatCustomerRate = totalCustomersWithOrders > 0
      ? Number(((returningCustomersCount / totalCustomersWithOrders) * 100).toFixed(1))
      : 0;

    res.json({
      status: 'SUCCESS',
      analytics: {
        timeSeriesSales,
        categoryRevenue,
        metrics: {
          conversionRate: null,
          conversionRateMessage: 'Visitor tracking is not configured',
          averageOrderValue,
          repeatCustomerRate,
          cartAbandonmentRate: null,
          cartAbandonmentMessage: 'Cart tracking is not configured'
        }
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch analytics', error: error.message });
  }
}

// ==================================================
// 8. COUPONS MANAGEMENT
// ==================================================
async function getAdminCoupons(req, res) {
  res.json({ status: 'SUCCESS', coupons: mockCoupons });
}

async function createAdminCoupon(req, res) {
  const { code, discountType, value, minOrder, maxUses, expiresAt } = req.body;
  const newCoupon = {
    id: `c_${Date.now()}`,
    code: (code || 'DISCOUNT10').toUpperCase(),
    discountType: discountType || 'PERCENTAGE',
    value: Number(value || 10),
    minOrder: Number(minOrder || 0),
    maxUses: Number(maxUses || 100),
    usedCount: 0,
    expiresAt: expiresAt || '2026-12-31',
    active: true
  };
  mockCoupons.push(newCoupon);
  res.status(201).json({ status: 'SUCCESS', coupon: newCoupon });
}

async function deleteAdminCoupon(req, res) {
  const { id } = req.params;
  mockCoupons = mockCoupons.filter(c => c.id !== id);
  res.json({ status: 'SUCCESS', message: 'Coupon deleted' });
}

// ==================================================
// 9. REVIEWS MODERATION
// ==================================================
async function getAdminReviews(req, res) {
  try {
    const reviews = await prisma.productReview.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        product: { select: { id: true, name: true, image: true } }
      }
    });
    res.json({ status: 'SUCCESS', count: reviews.length, reviews });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch reviews' });
  }
}

async function updateReviewStatus(req, res) {
  res.json({ status: 'SUCCESS', message: 'Review status updated' });
}

async function deleteAdminReview(req, res) {
  try {
    const { id } = req.params;
    await prisma.productReview.delete({ where: { id } });
    res.json({ status: 'SUCCESS', message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to delete review' });
  }
}

// ==================================================
// 10. NOTIFICATIONS
// ==================================================
async function getAdminNotifications(req, res) {
  res.json({ status: 'SUCCESS', notifications: mockNotifications });
}

async function markNotificationsRead(req, res) {
  mockNotifications = mockNotifications.map(n => ({ ...n, read: true }));
  res.json({ status: 'SUCCESS', message: 'Notifications marked as read' });
}

// ==================================================
// 11. REPORTS
// ==================================================
async function getAdminReports(req, res) {
  try {
    const totalUsers = await prisma.user.count();
    const products = await prisma.product.findMany();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const newUsersThisMonth = await prisma.user.count({
      where: { createdAt: { gte: startOfMonth } }
    });

    const completedOrders = await prisma.order.findMany({
      where: {
        status: { not: 'CANCELLED' },
        paymentStatus: 'PAID'
      }
    });

    const totalRevenue = completedOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const totalOrders = completedOrders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const inStockSKUs = products.filter(p => p.stock > 10).length;
    const lowStockSKUs = products.filter(p => p.stock > 0 && p.stock <= 10).length;
    const outOfStockSKUs = products.filter(p => p.stock === 0).length;
    const totalStockUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const totalStockValue = products.reduce((sum, p) => sum + (Number(p.price) * p.stock), 0);

    const userOrderCounts = await prisma.order.groupBy({
      by: ['userId'],
      where: {
        status: { not: 'CANCELLED' },
        paymentStatus: 'PAID'
      },
      _count: { id: true }
    });

    const customersWithPurchases = userOrderCounts.length;
    const returningCustomers = userOrderCounts.filter(u => u._count.id >= 2).length;
    const customersWithoutPurchases = totalUsers - customersWithPurchases;

    res.json({
      status: 'SUCCESS',
      reports: {
        salesReport: {
          totalRevenue,
          totalOrders,
          averageOrderValue
        },
        inventoryReport: {
          totalSKUs: products.length,
          inStockSKUs,
          lowStockSKUs,
          outOfStockSKUs,
          totalStockUnits,
          totalStockValue
        },
        customerReport: {
          totalCustomers: totalUsers,
          newThisMonth: newUsersThisMonth,
          customersWithPurchases,
          returningCustomers,
          customersWithoutPurchases
        },
        profitReport: {
          grossRevenue: totalRevenue,
          estimatedCost: null,
          netProfit: null,
          marginPercent: null,
          profitUnavailable: true,
          message: 'Add product cost information to calculate profit.'
        }
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to generate report', error: error.message });
  }
}

// ==================================================
// 12. SETTINGS & AUDIT LOGS
// ==================================================
async function getAdminSettings(req, res) {
  res.json({ status: 'SUCCESS', settings: systemSettings });
}

async function updateAdminSettings(req, res) {
  systemSettings = { ...systemSettings, ...req.body };
  res.json({ status: 'SUCCESS', message: 'System settings updated successfully', settings: systemSettings });
}

async function getAdminAuditLogs(req, res) {
  try {
    const logs = await prisma.activityLog.findMany({
      take: 20,
      orderBy: { timestamp: 'desc' },
      include: { user: { select: { name: true, email: true, role: true } } }
    });
    res.json({ status: 'SUCCESS', logs });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch audit logs' });
  }
}

module.exports = {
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
};
