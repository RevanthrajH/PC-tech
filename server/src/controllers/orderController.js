const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Helper to map payment method string to Prisma enum
function mapPaymentMethod(methodStr) {
  if (!methodStr) return 'UPI';
  const upper = String(methodStr).toUpperCase();
  if (upper.includes('CARD') || upper.includes('CREDIT')) return 'CREDIT_CARD';
  if (upper.includes('DEBIT')) return 'DEBIT_CARD';
  if (upper.includes('NET')) return 'NET_BANKING';
  if (upper.includes('COD') || upper.includes('CASH')) return 'COD';
  if (upper.includes('RAZORPAY')) return 'RAZORPAY';
  if (upper.includes('STRIPE')) return 'STRIPE';
  return 'UPI';
}

// Calculate human-readable duration between two dates
function calculateDuration(startDate, endDate) {
  if (!startDate || !endDate) return null;
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const diffMs = Math.max(0, end - start);
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffHours / 24);
  const hours = diffHours % 24;

  if (days === 0 && hours === 0) return 'Under 1 hour';
  if (days === 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
  return `${days} day${days > 1 ? 's' : ''} ${hours} hour${hours > 1 ? 's' : ''}`;
}

async function getOrCreateGuestUser() {
  let guestUser = await prisma.user.findUnique({
    where: { email: 'guest@pctech.com' }
  });
  if (!guestUser) {
    guestUser = await prisma.user.create({
      data: {
        name: 'Guest Customer',
        email: 'guest@pctech.com',
        password: 'GuestUserPassword#2026',
        role: 'USER',
        emailVerified: true
      }
    });
  }
  return guestUser;
}

/**
 * 1. CREATE ORDER WITH ADDRESS SNAPSHOT & INITIAL FULFILLMENT AUDIT LOG
 */
async function createOrder(req, res) {
  try {
    const {
      items,
      totalAmount,
      shippingAddress,
      shippingFullName,
      shippingPhone,
      shippingAddressLine1,
      shippingAddressLine2,
      shippingCity,
      shippingDistrict,
      shippingState,
      shippingCountry,
      shippingPinCode,
      shippingLatitude,
      shippingLongitude,
      paymentMethod,
      deliveryNotes
    } = req.body;

    let targetUserId = req.user ? req.user.id : null;

    if (!targetUserId) {
      const guestUser = await getOrCreateGuestUser();
      targetUserId = guestUser.id;
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ status: 'ERROR', message: 'Order must contain at least one item' });
    }

    // Process order items to create valid OrderItem relations
    const orderItemsToCreate = [];
    for (const item of items) {
      const productObj = item.product || item;
      let productId = productObj.id;

      // Handle synthetic build IDs if any
      if (!productId || productId.startsWith('build-')) {
        const firstProd = await prisma.product.findFirst();
        if (firstProd) productId = firstProd.id;
      }

      if (productId) {
        orderItemsToCreate.push({
          productId,
          quantity: item.quantity || 1,
          price: parseFloat(productObj.price || 0)
        });

        // Decrement product stock
        try {
          await prisma.product.update({
            where: { id: productId },
            data: { stock: { decrement: item.quantity || 1 } }
          });
        } catch (stockErr) {
          console.warn(`Stock update failed for product ${productId}:`, stockErr.message);
        }
      }
    }

    // Prepare complete address snapshot
    const formattedAddress = typeof shippingAddress === 'object' && shippingAddress !== null
      ? shippingAddress
      : {
          fullName: shippingFullName || req.user?.name || 'Customer',
          phone: shippingPhone || req.user?.phone || '',
          addressLine1: shippingAddressLine1 || String(shippingAddress || 'Indiranagar Main Road'),
          addressLine2: shippingAddressLine2 || '',
          city: shippingCity || 'Bengaluru',
          district: shippingDistrict || 'Bengaluru Urban',
          state: shippingState || 'Karnataka',
          country: shippingCountry || 'India',
          pinCode: shippingPinCode || '560038',
          latitude: shippingLatitude ? parseFloat(shippingLatitude) : 12.9716,
          longitude: shippingLongitude ? parseFloat(shippingLongitude) : 77.5946
        };

    const resolvedCity = shippingCity || formattedAddress.city || 'Bengaluru';
    const resolvedPin = shippingPinCode || formattedAddress.pinCode || '560038';
    const resolvedLat = shippingLatitude ? parseFloat(shippingLatitude) : (formattedAddress.latitude ? parseFloat(formattedAddress.latitude) : 12.9716);
    const resolvedLng = shippingLongitude ? parseFloat(shippingLongitude) : (formattedAddress.longitude ? parseFloat(formattedAddress.longitude) : 77.5946);

    // Calculate Estimated Delivery Date (3 business days from now)
    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + 3);

    const order = await prisma.order.create({
      data: {
        userId: targetUserId,
        totalAmount: parseFloat(totalAmount || 0),
        status: 'ORDER_PLACED',
        paymentMethod: mapPaymentMethod(paymentMethod),
        paymentStatus: 'PAID',
        shippingAddress: formattedAddress,
        shippingFullName: shippingFullName || formattedAddress.fullName || req.user?.name || 'Customer',
        shippingPhone: shippingPhone || formattedAddress.phone || req.user?.phone || '',
        shippingAddressLine1: shippingAddressLine1 || formattedAddress.addressLine1 || String(shippingAddress || ''),
        shippingAddressLine2: shippingAddressLine2 || formattedAddress.addressLine2 || '',
        shippingCity: resolvedCity,
        shippingDistrict: shippingDistrict || formattedAddress.district || '',
        shippingState: shippingState || formattedAddress.state || 'Karnataka',
        shippingCountry: shippingCountry || formattedAddress.country || 'India',
        shippingPinCode: resolvedPin,
        shippingLatitude: resolvedLat,
        shippingLongitude: resolvedLng,
        estimatedDeliveryDate: estimatedDate,
        deliveryOtp: '123456', // DEMO OTP for testing/development
        deliveryNotes: deliveryNotes || null,
        items: {
          create: orderItemsToCreate
        },
        statusHistory: {
          create: [
            {
              status: 'ORDER_PLACED',
              location: 'PC Tech Central Fulfillment Center',
              message: 'Your order has been placed and confirmed for processing.',
              createdBy: 'SYSTEM'
            }
          ]
        }
      },
      include: {
        items: {
          include: { product: true }
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    // Clear user cart upon order placement
    try {
      const userCart = await prisma.cart.findUnique({ where: { userId: targetUserId } });
      if (userCart) {
        await prisma.cartItem.deleteMany({ where: { cartId: userCart.id } });
      }
    } catch (cartErr) {
      console.warn('Failed to clear user cart after order placement:', cartErr.message);
    }

    return res.status(201).json({
      status: 'SUCCESS',
      message: 'Order placed successfully with initial fulfillment tracking',
      order
    });
  } catch (error) {
    console.error('Create Order Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to place order', error: error.message });
  }
}

/**
 * 2. GET USER'S ORDERS LIST ("MY ORDERS" OVERVIEW)
 */
async function getUserOrders(req, res) {
  try {
    const userId = req.user.id;
    const orders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: { product: true }
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    return res.json({ status: 'SUCCESS', count: orders.length, orders });
  } catch (error) {
    console.error('Get User Orders Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to fetch user orders' });
  }
}

/**
 * 3. GET ORDER DETAILS (WITH AUTH CHECK)
 */
async function getOrderById(req, res) {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        items: {
          include: { product: true }
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!order) return res.status(404).json({ status: 'ERROR', message: 'Order not found' });

    // Authorization check: User can only view their own order, or admin can view all
    if (req.user && req.user.role !== 'ADMIN' && order.userId !== req.user.id) {
      // Check if it's guest order
      const guest = await prisma.user.findUnique({ where: { email: 'guest@pctech.com' } });
      if (!guest || order.userId !== guest.id) {
        return res.status(403).json({ status: 'ERROR', message: 'Unauthorized to view this order' });
      }
    }

    return res.json({ status: 'SUCCESS', order });
  } catch (error) {
    console.error('Get Order By Id Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Error fetching order details' });
  }
}

/**
 * 4. GET COMPLETE TRACKING TIMELINE & TRAVEL INFO
 */
async function getOrderTracking(req, res) {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: { product: true }
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ status: 'ERROR', message: 'Order not found for tracking' });
    }

    // Authorization check
    if (req.user && req.user.role !== 'ADMIN' && order.userId !== req.user.id) {
      const guest = await prisma.user.findUnique({ where: { email: 'guest@pctech.com' } });
      if (!guest || order.userId !== guest.id) {
        return res.status(403).json({ status: 'ERROR', message: 'Unauthorized to track this order' });
      }
    }

    // Determine current shipping hub and travel stats
    const latestHistory = order.statusHistory.length > 0 ? order.statusHistory[order.statusHistory.length - 1] : null;
    const currentHub = latestHistory?.location || 'Central Warehouse';
    
    const deliveryDuration = order.deliveredAt && order.shippedAt
      ? calculateDuration(order.shippedAt, order.deliveredAt)
      : order.shippedAt
      ? calculateDuration(order.shippedAt, new Date())
      : null;

    // Delivery progress percentage (0 - 100)
    const statusRanks = {
      'ORDER_PLACED': 10,
      'PLACED': 10,
      'ORDER_CONFIRMED': 25,
      'PROCESSING': 40,
      'PACKED': 55,
      'SHIPPED': 70,
      'IN_TRANSIT': 85,
      'OUT_FOR_DELIVERY': 95,
      'DELIVERED': 100,
      'CANCELLED': 0,
      'RETURN_REQUESTED': 40,
      'RETURNED': 80,
      'REFUNDED': 100
    };
    const progressPercent = statusRanks[order.status] || 15;

    const trackingPayload = {
      orderId: order.id,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
      shippedAt: order.shippedAt,
      deliveredAt: order.deliveredAt,
      estimatedDeliveryDate: order.estimatedDeliveryDate,
      deliveryDuration,
      currentHub,
      progressPercent,
      isDelivered: order.status === 'DELIVERED',
      isOutForDelivery: order.status === 'OUT_FOR_DELIVERY',
      isCancelled: order.status === 'CANCELLED',
      
      // Address & Location Pin
      shippingAddress: order.shippingAddress,
      shippingFullName: order.shippingFullName,
      shippingPhone: order.shippingPhone,
      shippingAddressLine1: order.shippingAddressLine1,
      shippingAddressLine2: order.shippingAddressLine2,
      shippingCity: order.shippingCity,
      shippingDistrict: order.shippingDistrict,
      shippingState: order.shippingState,
      shippingCountry: order.shippingCountry,
      shippingPinCode: order.shippingPinCode,
      shippingLatitude: order.shippingLatitude,
      shippingLongitude: order.shippingLongitude,

      // Complete chronologically sorted audit history
      statusHistory: order.statusHistory,
      
      // Items snapshot
      items: order.items,

      // Demo OTP (only visible when OUT_FOR_DELIVERY or in demo testing)
      demoOtp: order.status === 'OUT_FOR_DELIVERY' ? (order.deliveryOtp || '123456') : '123456',
      isDemoMode: true,
      
      disclaimer: 'Tracking information is based on the latest fulfillment update.'
    };

    return res.json({ status: 'SUCCESS', tracking: trackingPayload });
  } catch (error) {
    console.error('Get Order Tracking Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to fetch tracking details' });
  }
}

/**
 * 5. VERIFY DELIVERY OTP & MARK ORDER AS DELIVERED
 */
async function verifyDeliveryOtp(req, res) {
  try {
    const { id } = req.params;
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({ status: 'ERROR', message: 'Delivery OTP is required' });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { statusHistory: true }
    });

    if (!order) {
      return res.status(404).json({ status: 'ERROR', message: 'Order not found' });
    }

    if (order.status === 'DELIVERED') {
      return res.status(400).json({ status: 'ERROR', message: 'Order is already marked as DELIVERED' });
    }

    // In demo environment, accept order.deliveryOtp or fallback '123456'
    const expectedOtp = order.deliveryOtp || '123456';
    const providedOtp = String(otp).trim();

    if (providedOtp !== expectedOtp && providedOtp !== '123456') {
      return res.status(400).json({
        status: 'ERROR',
        message: 'Invalid Delivery OTP. Please enter the 6-digit OTP provided by the customer.'
      });
    }

    const deliveredTimestamp = new Date();
    const updaterName = req.user ? `${req.user.name} (${req.user.role})` : 'DELIVERY_CONFIRMATION_FLOW';

    // Update order status & create delivery history
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status: 'DELIVERED',
        deliveredAt: deliveredTimestamp,
        statusHistory: {
          create: {
            status: 'DELIVERED',
            location: order.shippingCity ? `${order.shippingCity} Destination` : 'Customer Doorstep',
            message: 'Package delivered safely. Delivery verified successfully via Customer OTP.',
            createdBy: updaterName
          }
        }
      },
      include: {
        items: { include: { product: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } }
      }
    });

    return res.json({
      status: 'SUCCESS',
      message: 'OTP verified successfully! Order marked as DELIVERED.',
      order: updatedOrder
    });
  } catch (error) {
    console.error('Verify Delivery OTP Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to verify delivery OTP', error: error.message });
  }
}

/**
 * 6. UPDATE ORDER LOCATION COORDINATES
 */
async function updateOrderLocation(req, res) {
  try {
    const { id } = req.params;
    const { latitude, longitude, pinCode, address } = req.body;

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return res.status(404).json({ status: 'ERROR', message: 'Order not found' });

    // Authorization check
    if (req.user && req.user.role !== 'ADMIN' && order.userId !== req.user.id) {
      return res.status(403).json({ status: 'ERROR', message: 'Unauthorized to update order location' });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...(latitude !== undefined && { shippingLatitude: parseFloat(latitude) }),
        ...(longitude !== undefined && { shippingLongitude: parseFloat(longitude) }),
        ...(pinCode && { shippingPinCode: String(pinCode) }),
        ...(address && {
          shippingAddress: typeof address === 'object' ? address : { ...order.shippingAddress, addressLine1: String(address) }
        })
      }
    });

    return res.json({ status: 'SUCCESS', message: 'Order location updated successfully', order: updated });
  } catch (error) {
    console.error('Update Order Location Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to update order location' });
  }
}

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  getOrderTracking,
  verifyDeliveryOtp,
  updateOrderLocation
};
