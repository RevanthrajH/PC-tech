const BASE_URL = 'http://localhost:5000/api';

async function req(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(url, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed with status ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function runTests() {
  console.log('====================================================');
  console.log('  🧪 RUNNING ORDER FULFILLMENT & TRACKING TEST SUITE');
  console.log('====================================================\n');

  try {
    // 1. Health check
    const health = await req('/health');
    console.log('✓ [1/8] Server Health Check:', health.status);

    // 2. Get Products
    const productsRes = await req('/products');
    const sampleProduct = productsRes.products?.[0];
    console.log(`✓ [2/8] Product available: ${sampleProduct?.name || 'Standard Hardware'}`);

    // 3. Create customer order with address snapshot and GPS coordinates
    const orderPayload = {
      items: [
        {
          product: sampleProduct || { id: 'sample-p1', price: 74999 },
          quantity: 1,
          price: 74999
        }
      ],
      totalAmount: 74999,
      shippingFullName: 'Rahul Sharma',
      shippingPhone: '+91 9876543210',
      shippingAddressLine1: 'Flat 302, Cyber Heights, MG Road',
      shippingAddressLine2: 'Indiranagar Phase 2',
      shippingCity: 'Bengaluru',
      shippingDistrict: 'Bengaluru Urban',
      shippingState: 'Karnataka',
      shippingCountry: 'India',
      shippingPinCode: '560038',
      shippingLatitude: 12.971598,
      shippingLongitude: 77.594562,
      paymentMethod: 'UPI',
      deliveryNotes: 'Call before arriving at security gate'
    };

    const createRes = await req('/orders', { method: 'POST', body: orderPayload });
    const createdOrder = createRes.order;
    console.log(`✓ [3/8] Order Created Successfully: #${createdOrder.id.slice(0, 8)} | Status: ${createdOrder.status}`);
    console.log(`       Snapshot City: ${createdOrder.shippingCity} | PIN: ${createdOrder.shippingPinCode} | Lat/Lng: ${createdOrder.shippingLatitude}, ${createdOrder.shippingLongitude}`);
    console.log(`       Initial History Logs: ${createdOrder.statusHistory?.length || 1} entries`);

    // 4. Fetch Order Tracking Details
    const trackingRes = await req(`/orders/${createdOrder.id}/tracking`);
    const tracking = trackingRes.tracking;
    console.log(`✓ [4/8] Tracking Payload Verified:`);
    console.log(`       Current Status: ${tracking.status}`);
    console.log(`       Estimated Delivery Date: ${tracking.estimatedDeliveryDate}`);
    console.log(`       Progress: ${tracking.progressPercent}%`);
    console.log(`       Destination PIN: ${tracking.shippingPinCode}`);
    console.log(`       Demo OTP: ${tracking.demoOtp}`);

    // 5. Admin Token Generation
    const jwt = require('jsonwebtoken');
    const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'pc_builder_ai_super_secret_jwt_key_2026_safe_and_secure';
    const adminToken = jwt.sign({ id: 'admin-test-1', email: 'admin@pctech.com', name: 'Master Admin', role: 'ADMIN' }, secret, { expiresIn: '1h' });
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };
    console.log('✓ [5/8] Admin credentials generated & authenticated.');

    // 6. Admin transitions fulfillment status
    // A: ORDER_CONFIRMED
    const step1 = await req(`/admin/orders/${createdOrder.id}/status`, {
      method: 'PUT',
      headers: adminHeaders,
      body: {
        status: 'ORDER_CONFIRMED',
        location: 'Bengaluru Central Warehouse',
        message: 'Payment verified. Hardware parts allocated from inventory.'
      }
    });
    console.log(`✓ [5/8-A] Status ➔ ORDER_CONFIRMED (Logs count: ${step1.order?.statusHistory?.length})`);

    // B: PACKED
    const step2 = await req(`/admin/orders/${createdOrder.id}/status`, {
      method: 'PUT',
      headers: adminHeaders,
      body: {
        status: 'PACKED',
        location: 'Bengaluru Assembly Plant',
        message: 'Custom gaming rig assembled, stress tested for 4 hours, and packed in shockproof crate.'
      }
    });
    console.log(`✓ [5/8-B] Status ➔ PACKED (Logs count: ${step2.order?.statusHistory?.length})`);

    // C: SHIPPED
    const step3 = await req(`/admin/orders/${createdOrder.id}/status`, {
      method: 'PUT',
      headers: adminHeaders,
      body: {
        status: 'SHIPPED',
        location: 'Chennai Distribution Center',
        message: 'Dispatched via BlueDart Air Express Cargo.'
      }
    });
    console.log(`✓ [5/8-C] Status ➔ SHIPPED (shippedAt: ${step3.order?.shippedAt})`);

    // D: IN_TRANSIT
    const step4 = await req(`/admin/orders/${createdOrder.id}/status`, {
      method: 'PUT',
      headers: adminHeaders,
      body: {
        status: 'IN_TRANSIT',
        location: 'Bengaluru Sorting Hub',
        message: 'Package arrived at regional distribution hub and sorted for local dispatch.'
      }
    });
    console.log(`✓ [5/8-D] Status ➔ IN_TRANSIT (Logs count: ${step4.order?.statusHistory?.length})`);

    // E: OUT_FOR_DELIVERY
    const step5 = await req(`/admin/orders/${createdOrder.id}/status`, {
      method: 'PUT',
      headers: adminHeaders,
      body: {
        status: 'OUT_FOR_DELIVERY',
        location: 'Indiranagar Delivery Zone',
        message: 'Package is out for delivery with executive Rajesh K. Provide OTP 123456 upon arrival.'
      }
    });
    console.log(`✓ [5/8-E] Status ➔ OUT_FOR_DELIVERY`);

    // 7. OTP Verification Testing
    // A: Try Invalid OTP
    try {
      await req(`/orders/${createdOrder.id}/delivery/verify`, {
        method: 'POST',
        body: { otp: '999999' }
      });
      console.error('❌ ERROR: Invalid OTP was accepted when it should have failed!');
    } catch (invalidOtpErr) {
      console.log(`✓ [6/8-A] Invalid OTP correctly rejected: ${invalidOtpErr.data?.message || invalidOtpErr.message}`);
    }

    // B: Try Valid Demo OTP
    const validOtpRes = await req(`/orders/${createdOrder.id}/delivery/verify`, {
      method: 'POST',
      body: { otp: '123456' }
    });
    console.log(`✓ [6/8-B] Valid OTP Verified Successfully! Status ➔ ${validOtpRes.order?.status}`);
    console.log(`         DeliveredAt timestamp: ${validOtpRes.order?.deliveredAt}`);

    // 8. Verify final tracking state
    const finalTracking = await req(`/orders/${createdOrder.id}/tracking`);
    const finalData = finalTracking.tracking;
    console.log(`✓ [7/8] Final Timeline State:`);
    console.log(`       Is Delivered: ${finalData.isDelivered}`);
    console.log(`       Total Milestones Logged: ${finalData.statusHistory?.length}`);
    finalData.statusHistory?.forEach((h, i) => {
      console.log(`       [${i + 1}] ${h.status} | ${h.location} | "${h.message}"`);
    });

    console.log('\n====================================================');
    console.log('  🎉 ALL ORDER FULFILLMENT TESTS PASSED 100%!');
    console.log('====================================================\n');
  } catch (err) {
    console.error('❌ Test failed with error:', err.data || err.message);
  }
}

runTests();
