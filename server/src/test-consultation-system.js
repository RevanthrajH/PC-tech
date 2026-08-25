const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes/apiRoutes');

// Create test server instance
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', apiRoutes);

const server = app.listen(5099, async () => {
  console.log('🚀 Test server running on http://localhost:5099');
  const baseUrl = 'http://localhost:5099/api';

  const postJSON = async (url, body, token) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(data)}`);
    return data;
  };

  const getJSON = async (url, token) => {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(url, { method: 'GET', headers });
    const data = await res.json();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(data)}`);
    return data;
  };

  const putJSON = async (url, body, token) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(url, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(data)}`);
    return data;
  };

  try {
    console.log('\n=========================================');
    console.log('1. TESTING CONSULTATION REQUIREMENTS FLOWS');
    console.log('=========================================');

    // 1. Gaming Flow
    console.log('--> Submitting Gaming & Streaming Requirements...');
    const gamingData = await postJSON(`${baseUrl}/consultation/submit-requirements`, {
      purpose: 'Gaming & Streaming',
      budget: 89999,
      targetGames: ['Valorant', 'Cyberpunk 2077', 'GTA V'],
      resolution: '1440p',
      performanceLevel: '144 FPS+',
      streamingRequirement: 'Yes — Casual Streaming',
      ramRequirement: '16GB',
      storageRequirement: '1TB SSD',
      upgradePlans: ['Yes — GPU', 'Yes — RAM'],
      purchaseTimeframe: 'THIS_WEEK'
    });

    console.log('✓ Gaming submission success!');
    console.log(`  Requirement ID: ${gamingData.requirementId}`);
    console.log(`  Generated Recommendation Tiers: ${gamingData.recommendations.length}`);
    gamingData.recommendations.forEach(r => {
      console.log(`  - [${r.tierTitle}]: ${r.buildName} -> ${r.formattedPrice} (Stock: ${r.stockStatus})`);
      console.log(`    Why: ${r.whyPoints[0]}`);
    });

    const requirementId = gamingData.requirementId;

    // 2. Engineering & CAD Flow
    console.log('\n--> Submitting Engineering & CAD Requirements...');
    const engData = await postJSON(`${baseUrl}/consultation/submit-requirements`, {
      purpose: 'Engineering & Study',
      studyField: 'Mechanical Engineering',
      budget: 84999,
      targetSoftware: ['SolidWorks', 'AutoCAD', 'ANSYS', 'MATLAB'],
      workload: 'Heavy',
      ramRequirement: '32GB',
      storageRequirement: '1TB SSD',
      purchaseTimeframe: 'THIS_MONTH'
    });
    console.log('✓ Engineering submission success!');
    console.log(`  Best Match: ${engData.recommendations[0].buildName} (${engData.recommendations[0].formattedPrice})`);

    // 3. Office & Business Flow
    console.log('\n--> Submitting Office & Business Requirements...');
    const offData = await postJSON(`${baseUrl}/consultation/submit-requirements`, {
      purpose: 'Office & Business',
      workload: 'Advanced Excel & Large Datasets',
      budget: 45000,
      monitorCount: 2,
      ramRequirement: '16GB',
      storageRequirement: '500GB SSD',
      purchaseTimeframe: 'RIGHT_NOW'
    });
    console.log('✓ Office submission success!');
    console.log(`  Best Match: ${offData.recommendations[0].buildName} (${offData.recommendations[0].formattedPrice})`);

    // 4. Production & Creator Flow
    console.log('\n--> Submitting Production & Creator Requirements...');
    const creatorData = await postJSON(`${baseUrl}/consultation/submit-requirements`, {
      purpose: 'Production & Creation',
      creationType: ['4K Video Editing', 'Blender Cycles Rendering'],
      targetSoftware: ['Premiere Pro', 'DaVinci Resolve', 'Blender'],
      budget: 149999,
      ramRequirement: '64GB+',
      storageRequirement: '2TB SSD',
      gpuPreference: 'NVIDIA'
    });
    console.log('✓ Creator submission success!');
    console.log(`  Best Match: ${creatorData.recommendations[0].buildName} (${creatorData.recommendations[0].formattedPrice})`);

    // 5. Data Science Flow
    console.log('\n--> Submitting Data Science & AI Requirements...');
    const dsData = await postJSON(`${baseUrl}/consultation/submit-requirements`, {
      purpose: 'Data Science & Other',
      dataScienceWorkload: ['Machine Learning & Deep Learning', 'Local LLM Models (Ollama)'],
      targetSoftware: ['PyTorch / TensorFlow', 'Python', 'Docker / Kubernetes'],
      budget: 189999,
      ramRequirement: '64GB+',
      storageRequirement: '2TB SSD',
      gpuPreference: 'CUDA / NVIDIA preferred'
    });
    console.log('✓ Data Science submission success!');
    console.log(`  Best Match: ${dsData.recommendations[0].buildName} (${dsData.recommendations[0].formattedPrice})`);

    console.log('\n=========================================');
    console.log('2. TESTING CONSULTATION CALL & PRE-ORDER');
    console.log('=========================================');

    // Request Consultation Call
    console.log('--> Requesting Consultation Call with PC Expert...');
    const callData = await postJSON(`${baseUrl}/consultation/request-call`, {
      requirementId,
      selectedBuildId: gamingData.recommendations[0].buildName,
      name: 'Revanth PC Enthusiast',
      phone: '+91 9876543210',
      email: 'revanth@example.com',
      preferredContactTime: 'Afternoon (1 PM – 5 PM)',
      callPreference: 'WHATSAPP',
      customerNotes: 'Need dual monitor HDMI/DP connectivity verification and silent fans.'
    });
    console.log('✓ Call request created:', callData);
    const consultationId = callData.consultationId;

    // Place Pre-Order
    console.log('\n--> Placing Pre-Order Reservation...');
    const preOrderData = await postJSON(`${baseUrl}/consultation/pre-order`, {
      requirementId,
      customerName: 'Revanth PC Enthusiast',
      customerEmail: 'revanth@example.com',
      customerPhone: '+91 9876543210',
      buildSnapshot: gamingData.recommendations[0],
      totalAmount: gamingData.recommendations[0].totalPrice,
      paymentStatus: 'PENDING',
      notes: 'Please pre-install Windows 11 Pro'
    });
    console.log('✓ Pre-order created:', preOrderData);

    // Fetch Public Pre-Builts
    console.log('\n--> Fetching Public Pre-Built PCs Catalog...');
    const preBuiltsData = await getJSON(`${baseUrl}/pre-builts`);
    console.log(`✓ Fetched ${preBuiltsData.preBuilts.length} official Pre-Built PCs from database:`);
    preBuiltsData.preBuilts.forEach(p => {
      console.log(`  - [${p.category}] ${p.name} -> ₹${Number(p.discountPrice || p.totalPrice).toLocaleString('en-IN')} (Stock: ${p.stock})`);
    });

    console.log('\n=========================================');
    console.log('3. TESTING ADMIN MANAGEMENT & SALES DESK');
    console.log('=========================================');

    // Login as Admin
    console.log('--> Authenticating Admin Session...');
    const adminLoginData = await postJSON(`${baseUrl}/auth/login`, {
      email: 'admin@pcbuilder.ai',
      password: 'Admin@123'
    });
    const adminToken = adminLoginData.accessToken || adminLoginData.tokens?.accessToken;
    console.log('✓ Admin authenticated successfully!');

    // Get Admin Consultations
    console.log('\n--> Fetching Consultations List in Admin...');
    const adminConsultations = await getJSON(`${baseUrl}/admin/consultations`, adminToken);
    console.log(`✓ Admin fetched ${adminConsultations.consultations.length} consultation requests.`);
    const firstConsultation = adminConsultations.consultations[0];
    console.log(`  First lead: ${firstConsultation.name} | Status: ${firstConsultation.status} | Purpose: ${firstConsultation.requirement?.purpose}`);

    // Update Consultation (Add Notes, Quote, Schedule Status)
    console.log('\n--> Updating Consultation Status & Adding Sales Notes...');
    const updateData = await putJSON(`${baseUrl}/admin/consultations/${consultationId}`, {
      status: 'CALL_SCHEDULED',
      internalNotes: 'Contacted customer via WhatsApp. Highly interested in 1440p gaming rig. Confirmed delivery address.',
      salesNotes: 'Offered 5% discount on 2TB NVMe upgrade.',
      finalQuote: 87999,
      recommendedBuild: 'PC Tech Gaming Pro 1440p (Specialist Calibrated)'
    }, adminToken);
    console.log('✓ Consultation updated:', updateData.message);

    // Convert Consultation to Official Order
    console.log('\n--> Converting Consultation to Official System Order...');
    const convertData = await postJSON(`${baseUrl}/admin/consultations/${consultationId}/convert-to-order`, {
      totalAmount: 87999,
      notes: 'Converted by Admin after successful sales call'
    }, adminToken);
    console.log('✓ Converted to Order! Order ID:', convertData.orderId);

    // Fetch Consultation Analytics (Part 22)
    console.log('\n--> Fetching Real Database Consultation Analytics...');
    const analyticsData = await getJSON(`${baseUrl}/admin/consultation-analytics`, adminToken);
    console.log('✓ Real Database Analytics:');
    console.log('  Total Requirements Recorded:', analyticsData.analytics.totalRequirementsCount);
    console.log('  Total Consultation Requests:', analyticsData.analytics.totalConsultationRequests);
    console.log('  Total Pre-Orders:', analyticsData.analytics.totalPreOrders);
    console.log('  Converted Count:', analyticsData.analytics.convertedCount);
    console.log('  Conversion Rate:', `${analyticsData.analytics.conversionRate}%`);
    console.log('  Purpose Distribution:', analyticsData.analytics.purposeDistribution);
    console.log('  Budget Distribution:', analyticsData.analytics.budgetDistribution);
    console.log('  Top Requested Games:', analyticsData.analytics.topGames.slice(0, 4));

    console.log('\n=========================================');
    console.log('✅ ALL BACKEND CONSULTATION TESTS PASSED!');
    console.log('=========================================');

  } catch (error) {
    console.error('❌ Test Failed:', error.message);
  } finally {
    server.close(() => {
      console.log('Test server closed.');
      process.exit(0);
    });
  }
});
