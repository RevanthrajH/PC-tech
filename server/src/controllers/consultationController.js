const { PrismaClient } = require('@prisma/client');
const { generateConsultationRecommendations } = require('../engine/consultationEngine');

const prisma = new PrismaClient();

/**
 * 1. Submit Questionnaire Requirements & Generate Recommendations
 */
async function submitRequirements(req, res) {
  try {
    const {
      purpose = "Gaming & Streaming",
      budget = 75000,
      workload,
      targetGames = [],
      targetSoftware = [],
      resolution = "1080p",
      performanceLevel = "High FPS",
      streamingRequirement = "No",
      studyField,
      monitorCount = 1,
      creationType = [],
      dataScienceWorkload = [],
      ramRequirement,
      storageRequirement,
      cpuPreference,
      gpuPreference,
      upgradePlans = [],
      purchaseTimeframe = "THIS_WEEK",
      selectedBuildId,
      rawAnswers = {},
      sessionId
    } = req.body;

    const userId = req.user ? req.user.id : null;
    const numBudget = Number(budget) || 75000;

    // 1. Fetch active hardware products and official pre-builts from PostgreSQL
    const [allProducts, officialPreBuilts] = await Promise.all([
      prisma.product.findMany({ orderBy: { price: 'asc' } }),
      prisma.preBuiltPC.findMany({ where: { status: 'ACTIVE' }, orderBy: { totalPrice: 'asc' } })
    ]);

    // 2. Run consultation recommendation engine
    const analysisResult = generateConsultationRecommendations(allProducts, officialPreBuilts, {
      purpose,
      budget: numBudget,
      workload,
      targetGames,
      targetSoftware,
      resolution,
      performanceLevel,
      streamingRequirement,
      studyField,
      monitorCount,
      creationType,
      dataScienceWorkload,
      ramRequirement,
      storageRequirement,
      cpuPreference,
      gpuPreference,
      upgradePlans,
      purchaseTimeframe
    });

    // 3. Persist requirement object in PostgreSQL
    const savedRequirement = await prisma.pCRequirement.create({
      data: {
        userId,
        sessionId: sessionId || null,
        purpose,
        workload: workload || null,
        targetGames: targetGames || [],
        targetSoftware: targetSoftware || [],
        resolution: resolution || null,
        performanceLevel: performanceLevel || null,
        streamingRequirement: streamingRequirement || null,
        studyField: studyField || null,
        monitorCount: Number(monitorCount) || 1,
        creationType: creationType || [],
        dataScienceWorkload: dataScienceWorkload || [],
        ramRequirement: ramRequirement || null,
        storageRequirement: storageRequirement || null,
        cpuPreference: cpuPreference || null,
        gpuPreference: gpuPreference || null,
        budget: numBudget,
        upgradePlans: upgradePlans || [],
        purchaseTimeframe: purchaseTimeframe || "THIS_WEEK",
        selectedBuildId: selectedBuildId || null,
        rawAnswers: rawAnswers || {}
      }
    });

    res.status(201).json({
      status: 'SUCCESS',
      requirementId: savedRequirement.id,
      requirementsSummary: analysisResult.requirementsSummary,
      recommendations: analysisResult.recommendations,
      matchedOfficialPreBuilts: analysisResult.matchedOfficialPreBuilts
    });
  } catch (error) {
    console.error('submitRequirements Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to process PC consultation requirements', error: error.message });
  }
}

/**
 * 2. Get Requirement by ID
 */
async function getRequirementById(req, res) {
  try {
    const { id } = req.params;
    const requirement = await prisma.pCRequirement.findUnique({
      where: { id },
      include: {
        consultationRequests: true,
        preOrders: true
      }
    });

    if (!requirement) {
      return res.status(404).json({ status: 'ERROR', message: 'PC Requirement record not found' });
    }

    res.json({ status: 'SUCCESS', requirement });
  } catch (error) {
    console.error('getRequirementById Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to load requirement', error: error.message });
  }
}

/**
 * 3. Request Consultation Call ("Talk to a PC Expert")
 */
async function requestConsultationCall(req, res) {
  try {
    const {
      requirementId,
      selectedBuildId,
      name,
      phone,
      email,
      preferredContactTime,
      callPreference = "CALL",
      customerNotes
    } = req.body;

    if (!name || !phone || !email) {
      return res.status(400).json({ status: 'ERROR', message: 'Name, phone, and email are required to request a consultation.' });
    }

    const userId = req.user ? req.user.id : null;

    const consultation = await prisma.consultationRequest.create({
      data: {
        userId,
        requirementId: requirementId || null,
        selectedBuildId: selectedBuildId || null,
        name,
        phone,
        email,
        preferredContactTime: preferredContactTime || "Anytime during business hours",
        callPreference: callPreference || "CALL",
        status: "NEW",
        customerNotes: customerNotes || null
      }
    });

    res.status(201).json({
      status: 'SUCCESS',
      message: 'Consultation request submitted! A PC Tech specialist will reach out to you shortly.',
      consultationId: consultation.id
    });
  } catch (error) {
    console.error('requestConsultationCall Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to submit consultation call request', error: error.message });
  }
}

/**
 * 4. Create Pre-Order (with or without payment)
 */
async function createPreOrder(req, res) {
  try {
    const {
      requirementId,
      buildId,
      preBuiltId,
      customerName,
      customerEmail,
      customerPhone,
      buildSnapshot = {},
      totalAmount = 0,
      paymentStatus = "PENDING",
      notes
    } = req.body;

    if (!customerName || !customerEmail || !customerPhone) {
      return res.status(400).json({ status: 'ERROR', message: 'Customer name, email, and phone are required for pre-order.' });
    }

    const userId = req.user ? req.user.id : null;
    const initialOrderStatus = paymentStatus === "PREORDER_PAID" ? "CONFIRMED" : "PREORDER_REQUESTED";

    const preOrder = await prisma.preOrder.create({
      data: {
        userId,
        requirementId: requirementId || null,
        preBuiltId: preBuiltId || null,
        customerName,
        customerEmail,
        customerPhone,
        buildSnapshot: buildSnapshot || {},
        totalAmount: Number(totalAmount || 0),
        paymentStatus: paymentStatus || "PENDING",
        orderStatus: initialOrderStatus,
        notes: notes || null
      }
    });

    res.status(201).json({
      status: 'SUCCESS',
      message: paymentStatus === 'PREORDER_PAID'
        ? 'Pre-order placed and paid successfully!'
        : 'Pre-order reservation received. Our sales team will confirm component allocation.',
      preOrderId: preOrder.id,
      orderStatus: preOrder.orderStatus,
      paymentStatus: preOrder.paymentStatus
    });
  } catch (error) {
    console.error('createPreOrder Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to submit pre-order', error: error.message });
  }
}

/**
 * 5. Public Pre-Built PCs Catalog
 */
async function getPreBuilts(req, res) {
  try {
    const { category, search, minPrice, maxPrice, status } = req.query;

    const whereClause = {};

    if (category && category !== 'ALL') {
      whereClause.category = { equals: category, mode: 'insensitive' };
    }

    if (status) {
      whereClause.status = status;
    } else {
      whereClause.status = 'ACTIVE';
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { purpose: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (minPrice || maxPrice) {
      whereClause.totalPrice = {};
      if (minPrice) whereClause.totalPrice.gte = Number(minPrice);
      if (maxPrice) whereClause.totalPrice.lte = Number(maxPrice);
    }

    const preBuilts = await prisma.preBuiltPC.findMany({
      where: whereClause,
      orderBy: { totalPrice: 'asc' }
    });

    res.json({ status: 'SUCCESS', preBuilts });
  } catch (error) {
    console.error('getPreBuilts Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch pre-builts', error: error.message });
  }
}

/**
 * 6. Get Single Pre-Built PC by ID
 */
async function getPreBuiltById(req, res) {
  try {
    const { id } = req.params;
    const preBuilt = await prisma.preBuiltPC.findUnique({
      where: { id }
    });

    if (!preBuilt) {
      return res.status(404).json({ status: 'ERROR', message: 'Pre-built PC not found' });
    }

    res.json({ status: 'SUCCESS', preBuilt });
  } catch (error) {
    console.error('getPreBuiltById Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch pre-built PC details', error: error.message });
  }
}

/**
 * 7. Get Current User's Consultation Requests
 */
async function getUserConsultations(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ status: 'ERROR', message: 'Unauthorized' });
    }

    const consultations = await prisma.consultationRequest.findMany({
      where: { userId: req.user.id },
      include: { requirement: true },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ status: 'SUCCESS', consultations });
  } catch (error) {
    console.error('getUserConsultations Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch user consultations', error: error.message });
  }
}

/**
 * 8. Get Current User's Pre-Orders
 */
async function getUserPreOrders(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ status: 'ERROR', message: 'Unauthorized' });
    }

    const preOrders = await prisma.preOrder.findMany({
      where: { userId: req.user.id },
      include: { preBuilt: true, requirement: true },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ status: 'SUCCESS', preOrders });
  } catch (error) {
    console.error('getUserPreOrders Error:', error);
    res.status(500).json({ status: 'ERROR', message: 'Failed to fetch user pre-orders', error: error.message });
  }
}

module.exports = {
  submitRequirements,
  getRequirementById,
  requestConsultationCall,
  createPreOrder,
  getPreBuilts,
  getPreBuiltById,
  getUserConsultations,
  getUserPreOrders
};
