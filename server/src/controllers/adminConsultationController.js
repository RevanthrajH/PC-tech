const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * 1. List Consultation Requests for Admin
 */
async function getAdminConsultations(req, res) {
  try {
    const { status, search, limit = 50, page = 1 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const whereClause = {};

    if (status && status !== 'ALL') {
      whereClause.status = status;
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [consultations, totalCount] = await Promise.all([
      prisma.consultationRequest.findMany({
        where: whereClause,
        include: {
          requirement: true,
          user: { select: { id: true, name: true, email: true, phone: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: Number(limit),
        skip
      }),
      prisma.consultationRequest.count({ where: whereClause })
    ]);

    res.json({
      status: 'SUCCESS',
      consultations,
      pagination: {
        totalCount,
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / Number(limit))
      }
    });
  } catch (error) {
    console.error('getAdminConsultations Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to load consultations', error: error.message });
  }
}

/**
 * 2. Get Detailed Consultation by ID
 */
async function getAdminConsultationById(req, res) {
  try {
    const { id } = req.params;
    const consultation = await prisma.consultationRequest.findUnique({
      where: { id },
      include: {
        requirement: true,
        user: { select: { id: true, name: true, email: true, phone: true, role: true } }
      }
    });

    if (!consultation) {
      return res.status(404).json({ status: 'ERROR', message: 'Consultation request not found' });
    }

    res.json({ status: 'SUCCESS', consultation });
  } catch (error) {
    console.error('getAdminConsultationById Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to load consultation details', error: error.message });
  }
}

/**
 * 3. Update Consultation Status, Internal Notes & Quotes
 */
async function updateAdminConsultation(req, res) {
  try {
    const { id } = req.params;
    const {
      status,
      internalNotes,
      salesNotes,
      recommendedBuild,
      finalQuote,
      followUpDate
    } = req.body;

    const data = {};
    if (status !== undefined) data.status = status;
    if (internalNotes !== undefined) data.internalNotes = internalNotes;
    if (salesNotes !== undefined) data.salesNotes = salesNotes;
    if (recommendedBuild !== undefined) data.recommendedBuild = recommendedBuild;
    if (finalQuote !== undefined) data.finalQuote = finalQuote ? Number(finalQuote) : null;
    if (followUpDate !== undefined) data.followUpDate = followUpDate ? new Date(followUpDate) : null;

    const updated = await prisma.consultationRequest.update({
      where: { id },
      data,
      include: { requirement: true }
    });

    res.json({ status: 'SUCCESS', message: 'Consultation updated successfully', consultation: updated });
  } catch (error) {
    console.error('updateAdminConsultation Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to update consultation', error: error.message });
  }
}

/**
 * 4. Convert Consultation or Pre-Order to Official System Order
 */
async function convertToOrder(req, res) {
  try {
    const { id } = req.params;
    const {
      userId,
      shippingAddress,
      totalAmount,
      items = [],
      notes
    } = req.body;

    // Find consultation
    const consultation = await prisma.consultationRequest.findUnique({
      where: { id },
      include: { requirement: true }
    });

    if (!consultation) {
      return res.status(404).json({ status: 'ERROR', message: 'Consultation record not found' });
    }

    // Determine customer ID (use existing User or find by email or admin user)
    let targetUserId = userId || consultation.userId;
    if (!targetUserId) {
      const existingUser = await prisma.user.findUnique({ where: { email: consultation.email } });
      if (existingUser) {
        targetUserId = existingUser.id;
      } else {
        // Find system admin or default user
        const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
        targetUserId = adminUser ? adminUser.id : (await prisma.user.findFirst())?.id;
      }
    }

    const orderTotal = Number(totalAmount || consultation.finalQuote || consultation.requirement?.budget || 50000);

    const defaultAddress = shippingAddress || {
      fullName: consultation.name,
      phone: consultation.phone,
      addressLine1: "Consultation Customer Address",
      city: "Bengaluru",
      district: "Bengaluru Urban",
      state: "Karnataka",
      country: "India",
      pinCode: "560001"
    };

    // Create the Order
    const newOrder = await prisma.order.create({
      data: {
        userId: targetUserId,
        totalAmount: orderTotal,
        status: 'ORDER_CONFIRMED',
        paymentStatus: 'PAID',
        paymentMethod: 'UPI',
        shippingAddress: defaultAddress,
        shippingFullName: defaultAddress.fullName || consultation.name,
        shippingPhone: defaultAddress.phone || consultation.phone,
        shippingAddressLine1: defaultAddress.addressLine1,
        shippingCity: defaultAddress.city || "Bengaluru",
        shippingDistrict: defaultAddress.district || "Bengaluru Urban",
        shippingState: defaultAddress.state || "Karnataka",
        shippingPinCode: defaultAddress.pinCode || "560001",
        deliveryNotes: notes || `Converted from Consultation Request #${consultation.id}`,
        statusHistory: {
          create: {
            status: 'ORDER_CONFIRMED',
            message: `Order generated from Sales Consultation #${consultation.id}`,
            createdBy: req.user ? req.user.email : 'ADMIN'
          }
        }
      }
    });

    // Mark Consultation as CONVERTED
    await prisma.consultationRequest.update({
      where: { id },
      data: {
        status: 'CONVERTED',
        internalNotes: `${consultation.internalNotes || ''}\n[CONVERTED TO ORDER]: Order ID #${newOrder.id}`.trim()
      }
    });

    res.status(201).json({
      status: 'SUCCESS',
      message: 'Consultation successfully converted into active system order!',
      orderId: newOrder.id
    });
  } catch (error) {
    console.error('convertToOrder Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to convert consultation to order', error: error.message });
  }
}

/**
 * 5. List Pre-Orders for Admin
 */
async function getAdminPreOrders(req, res) {
  try {
    const { status, limit = 50, page = 1 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const whereClause = {};
    if (status && status !== 'ALL') {
      whereClause.orderStatus = status;
    }

    const [preOrders, totalCount] = await Promise.all([
      prisma.preOrder.findMany({
        where: whereClause,
        include: {
          preBuilt: true,
          requirement: true,
          user: { select: { id: true, name: true, email: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: Number(limit),
        skip
      }),
      prisma.preOrder.count({ where: whereClause })
    ]);

    res.json({
      status: 'SUCCESS',
      preOrders,
      pagination: {
        totalCount,
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / Number(limit))
      }
    });
  } catch (error) {
    console.error('getAdminPreOrders Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to load pre-orders', error: error.message });
  }
}

/**
 * 6. Update Pre-Order Status
 */
async function updateAdminPreOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus, notes } = req.body;

    const data = {};
    if (orderStatus !== undefined) data.orderStatus = orderStatus;
    if (paymentStatus !== undefined) data.paymentStatus = paymentStatus;
    if (notes !== undefined) data.notes = notes;

    const updated = await prisma.preOrder.update({
      where: { id },
      data
    });

    res.json({ status: 'SUCCESS', message: 'Pre-order updated successfully', preOrder: updated });
  } catch (error) {
    console.error('updateAdminPreOrderStatus Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to update pre-order', error: error.message });
  }
}

/**
 * 7. Admin Pre-Built PCs CRUD
 */
async function getAdminPreBuilts(req, res) {
  try {
    const preBuilts = await prisma.preBuiltPC.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json({ status: 'SUCCESS', preBuilts });
  } catch (error) {
    console.error('getAdminPreBuilts Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch pre-builts', error: error.message });
  }
}

async function createAdminPreBuilt(req, res) {
  try {
    const {
      name,
      category,
      description,
      purpose,
      components,
      totalPrice,
      discountPrice,
      warranty = "3 Years Onsite Warranty",
      stock = 10,
      status = "ACTIVE",
      images = [],
      performanceTags = [],
      recommendedWorkloads = [],
      recommendedSoftware = [],
      isFeatured = false,
      rating = 4.9
    } = req.body;

    if (!name || !category || !purpose || !totalPrice || !components) {
      return res.status(400).json({ status: 'ERROR', message: 'Name, category, purpose, components, and totalPrice are required.' });
    }

    const preBuilt = await prisma.preBuiltPC.create({
      data: {
        name,
        category: category.toUpperCase(),
        description: description || '',
        purpose,
        components,
        totalPrice: Number(totalPrice),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        warranty,
        stock: Number(stock),
        status,
        images: images || [],
        performanceTags: performanceTags || [],
        recommendedWorkloads: recommendedWorkloads || [],
        recommendedSoftware: recommendedSoftware || [],
        isFeatured: Boolean(isFeatured),
        rating: Number(rating || 4.9)
      }
    });

    res.status(201).json({ status: 'SUCCESS', message: 'Pre-built PC created successfully', preBuilt });
  } catch (error) {
    console.error('createAdminPreBuilt Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to create pre-built PC', error: error.message });
  }
}

async function updateAdminPreBuilt(req, res) {
  try {
    const { id } = req.params;
    const {
      name,
      category,
      description,
      purpose,
      components,
      totalPrice,
      discountPrice,
      warranty,
      stock,
      status,
      images,
      performanceTags,
      recommendedWorkloads,
      recommendedSoftware,
      isFeatured,
      rating
    } = req.body;

    const data = {};
    if (name !== undefined) data.name = name;
    if (category !== undefined) data.category = category.toUpperCase();
    if (description !== undefined) data.description = description;
    if (purpose !== undefined) data.purpose = purpose;
    if (components !== undefined) data.components = components;
    if (totalPrice !== undefined) data.totalPrice = Number(totalPrice);
    if (discountPrice !== undefined) data.discountPrice = discountPrice ? Number(discountPrice) : null;
    if (warranty !== undefined) data.warranty = warranty;
    if (stock !== undefined) data.stock = Number(stock);
    if (status !== undefined) data.status = status;
    if (images !== undefined) data.images = images;
    if (performanceTags !== undefined) data.performanceTags = performanceTags;
    if (recommendedWorkloads !== undefined) data.recommendedWorkloads = recommendedWorkloads;
    if (recommendedSoftware !== undefined) data.recommendedSoftware = recommendedSoftware;
    if (isFeatured !== undefined) data.isFeatured = Boolean(isFeatured);
    if (rating !== undefined) data.rating = Number(rating);

    const updated = await prisma.preBuiltPC.update({
      where: { id },
      data
    });

    res.json({ status: 'SUCCESS', message: 'Pre-built PC updated successfully', preBuilt: updated });
  } catch (error) {
    console.error('updateAdminPreBuilt Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to update pre-built PC', error: error.message });
  }
}

async function deleteAdminPreBuilt(req, res) {
  try {
    const { id } = req.params;
    await prisma.preBuiltPC.delete({ where: { id } });
    res.json({ status: 'SUCCESS', message: 'Pre-built PC deleted successfully' });
  } catch (error) {
    console.error('deleteAdminPreBuilt Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to delete pre-built PC', error: error.message });
  }
}

/**
 * 8. Real Database Consultation Analytics (Calculated strictly from actual DB records)
 */
async function getConsultationAnalytics(req, res) {
  try {
    // 1. Fetch all requirements from DB
    const requirements = await prisma.pCRequirement.findMany();

    // 2. Fetch all consultations and pre-orders
    const [consultations, preOrders] = await Promise.all([
      prisma.consultationRequest.findMany(),
      prisma.preOrder.findMany()
    ]);

    // Aggregate Purpose
    const purposeCounts = {};
    requirements.forEach(r => {
      const p = r.purpose || 'Other';
      purposeCounts[p] = (purposeCounts[p] || 0) + 1;
    });

    // Aggregate Budget Ranges
    const budgetRanges = {
      '₹30K–₹50K': 0,
      '₹50K–₹70K': 0,
      '₹70K–₹1L': 0,
      '₹1L–₹1.5L': 0,
      '₹1.5L+': 0
    };
    requirements.forEach(r => {
      const b = Number(r.budget || 0);
      if (b < 50000) budgetRanges['₹30K–₹50K']++;
      else if (b < 70000) budgetRanges['₹50K–₹70K']++;
      else if (b < 100000) budgetRanges['₹70K–₹1L']++;
      else if (b < 150000) budgetRanges['₹1L–₹1.5L']++;
      else budgetRanges['₹1.5L+']++;
    });

    // Aggregate Games
    const gameCounts = {};
    requirements.forEach(r => {
      if (Array.isArray(r.targetGames)) {
        r.targetGames.forEach(g => {
          gameCounts[g] = (gameCounts[g] || 0) + 1;
        });
      }
    });
    const topGames = Object.entries(gameCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Aggregate Software
    const softwareCounts = {};
    requirements.forEach(r => {
      if (Array.isArray(r.targetSoftware)) {
        r.targetSoftware.forEach(s => {
          softwareCounts[s] = (softwareCounts[s] || 0) + 1;
        });
      }
    });
    const topSoftware = Object.entries(softwareCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Aggregate RAM Requirements
    const ramCounts = {};
    requirements.forEach(r => {
      const ram = r.ramRequirement || '16GB';
      ramCounts[ram] = (ramCounts[ram] || 0) + 1;
    });

    // Aggregate Storage
    const storageCounts = {};
    requirements.forEach(r => {
      const st = r.storageRequirement || '1TB SSD';
      storageCounts[st] = (storageCounts[st] || 0) + 1;
    });

    // Aggregate GPU / CPU Brand Preferences
    const gpuPreferences = { NVIDIA: 0, AMD: 0, 'No preference': 0 };
    const cpuPreferences = { Intel: 0, AMD: 0, 'No preference': 0 };
    requirements.forEach(r => {
      const gp = r.gpuPreference || 'No preference';
      if (gp.includes('NVIDIA') || gp.includes('CUDA')) gpuPreferences['NVIDIA']++;
      else if (gp.includes('AMD')) gpuPreferences['AMD']++;
      else gpuPreferences['No preference']++;

      const cp = r.cpuPreference || 'No preference';
      if (cp.includes('Intel')) cpuPreferences['Intel']++;
      else if (cp.includes('AMD')) cpuPreferences['AMD']++;
      else cpuPreferences['No preference']++;
    });

    // Aggregate Purchase Timeframe
    const timeframeCounts = {
      RIGHT_NOW: 0,
      THIS_WEEK: 0,
      THIS_MONTH: 0,
      RESEARCHING: 0,
      NOT_DECIDED: 0
    };
    requirements.forEach(r => {
      const tf = r.purchaseTimeframe || 'THIS_WEEK';
      if (timeframeCounts[tf] !== undefined) timeframeCounts[tf]++;
      else timeframeCounts['NOT_DECIDED']++;
    });

    // Consultation Status Breakdown
    const consultationStatusCounts = {
      NEW: 0,
      CONTACTED: 0,
      CALL_SCHEDULED: 0,
      CALL_COMPLETED: 0,
      FOLLOW_UP_REQUIRED: 0,
      CONVERTED: 0,
      NOT_INTERESTED: 0,
      CANCELLED: 0
    };
    consultations.forEach(c => {
      const st = c.status || 'NEW';
      if (consultationStatusCounts[st] !== undefined) consultationStatusCounts[st]++;
      else consultationStatusCounts['NEW']++;
    });

    // Conversion Metrics
    const totalConsultationRequests = consultations.length;
    const totalPreOrders = preOrders.length;
    const convertedCount = consultations.filter(c => c.status === 'CONVERTED').length;
    const conversionRate = totalConsultationRequests > 0
      ? Math.round((convertedCount / totalConsultationRequests) * 100)
      : 0;

    res.json({
      status: 'SUCCESS',
      analytics: {
        totalRequirementsCount: requirements.length,
        totalConsultationRequests,
        totalPreOrders,
        convertedCount,
        conversionRate,
        purposeDistribution: Object.entries(purposeCounts).map(([name, count]) => ({ name, count })),
        budgetDistribution: Object.entries(budgetRanges).map(([range, count]) => ({ range, count })),
        topGames,
        topSoftware,
        ramDistribution: Object.entries(ramCounts).map(([ram, count]) => ({ ram, count })),
        storageDistribution: Object.entries(storageCounts).map(([storage, count]) => ({ storage, count })),
        gpuPreferences: Object.entries(gpuPreferences).map(([brand, count]) => ({ brand, count })),
        cpuPreferences: Object.entries(cpuPreferences).map(([brand, count]) => ({ brand, count })),
        timeframeDistribution: Object.entries(timeframeCounts).map(([timeframe, count]) => ({ timeframe, count })),
        consultationStatusDistribution: Object.entries(consultationStatusCounts).map(([status, count]) => ({ status, count }))
      }
    });
  } catch (error) {
    console.error('getConsultationAnalytics Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to calculate consultation analytics', error: error.message });
  }
}

module.exports = {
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
};
