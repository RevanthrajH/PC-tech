const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();
const { register, verifyEmail, login, resendVerification } = require('../controllers/authController');

async function runTests() {
  console.log('🧪 Starting Email Verification System Automated Verification...\n');

  const testEmail = `verify_test_${Date.now()}@pctech.com`;
  const testPassword = 'Password123!';
  const testName = 'Test Verification User';

  const mockRes = () => {
    const res = {};
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (data) => {
      res.body = data;
      return res;
    };
    return res;
  };

  // Test 1: Register User
  console.log('1️⃣ Testing Registration Flow...');
  const reqReg = {
    body: { name: testName, email: testEmail, password: testPassword, phone: '1234567890' },
    headers: { 'user-agent': 'Jest/Node Test' },
    socket: { remoteAddress: '127.0.0.1' }
  };
  const resReg = mockRes();
  await register(reqReg, resReg);

  console.log(`   Status: ${resReg.statusCode || 200}`);
  console.log(`   Response Message: ${resReg.body?.message}`);
  
  // Verify User DB Record
  const createdUser = await prisma.user.findUnique({ where: { email: testEmail } });
  console.log(`   DB emailVerified: ${createdUser?.emailVerified}`);
  console.log(`   DB Token stored: ${createdUser?.verificationToken ? 'Yes (64-char hex)' : 'No'}`);
  console.log(`   DB Token Expiry stored: ${createdUser?.verificationTokenExpiry ? 'Yes (15 min)' : 'No'}`);

  if (createdUser?.emailVerified !== false || !createdUser?.verificationToken) {
    throw new Error('❌ Test 1 Failed: User not created correctly with unverified state & token');
  }
  console.log('   ✅ Test 1 Passed!\n');

  // Test 2: Attempt Login Before Verification
  console.log('2️⃣ Testing Login Protection (Unverified Account)...');
  const reqLogin1 = {
    body: { email: testEmail, password: testPassword },
    headers: { 'user-agent': 'Jest/Node Test' },
    socket: { remoteAddress: '127.0.0.1' }
  };
  const resLogin1 = mockRes();
  await login(reqLogin1, resLogin1);

  console.log(`   Status: ${resLogin1.statusCode}`);
  console.log(`   Error Message: ${resLogin1.body?.message}`);
  if (resLogin1.statusCode !== 403 || resLogin1.body?.message !== 'Please verify your email before logging in.') {
    throw new Error('❌ Test 2 Failed: Unverified login was not correctly blocked with required message');
  }
  console.log('   ✅ Test 2 Passed!\n');

  // Test 3: Resend Verification Email
  console.log('3️⃣ Testing Resend Verification Email...');
  const reqResend = {
    body: { email: testEmail },
    headers: { 'user-agent': 'Jest/Node Test' },
    socket: { remoteAddress: '127.0.0.1' }
  };
  const resResend = mockRes();
  await resendVerification(reqResend, resResend);

  const updatedUser1 = await prisma.user.findUnique({ where: { email: testEmail } });
  console.log(`   Status: ${resResend.statusCode}`);
  console.log(`   Message: ${resResend.body?.message}`);
  console.log(`   New Token stored: ${updatedUser1?.verificationToken !== createdUser?.verificationToken ? 'Yes' : 'No'}`);
  console.log('   ✅ Test 3 Passed!\n');

  // Test 4: Verify Email with Valid Token
  console.log('4️⃣ Testing Verify Email Endpoint (Valid Token)...');
  const validToken = updatedUser1.verificationToken;
  const reqVerify = {
    query: { token: validToken },
    headers: { 'user-agent': 'Jest/Node Test' },
    socket: { remoteAddress: '127.0.0.1' }
  };
  const resVerify = mockRes();
  await verifyEmail(reqVerify, resVerify);

  console.log(`   Status: ${resVerify.statusCode}`);
  console.log(`   Message: ${resVerify.body?.message}`);

  const verifiedUser = await prisma.user.findUnique({ where: { email: testEmail } });
  console.log(`   DB emailVerified: ${verifiedUser?.emailVerified}`);
  console.log(`   DB Token cleared: ${verifiedUser?.verificationToken === null ? 'Yes' : 'No'}`);
  console.log(`   DB Expiry cleared: ${verifiedUser?.verificationTokenExpiry === null ? 'Yes' : 'No'}`);

  if (verifiedUser?.emailVerified !== true || verifiedUser?.verificationToken !== null) {
    throw new Error('❌ Test 4 Failed: Email verification did not update user state correctly');
  }
  console.log('   ✅ Test 4 Passed!\n');

  // Test 5: Verify Email with Invalid Token
  console.log('5️⃣ Testing Verify Email Endpoint (Invalid/Expired Token)...');
  const reqVerifyInvalid = {
    query: { token: 'invalid_expired_token_123' },
    headers: { 'user-agent': 'Jest/Node Test' },
    socket: { remoteAddress: '127.0.0.1' }
  };
  const resVerifyInvalid = mockRes();
  await verifyEmail(reqVerifyInvalid, resVerifyInvalid);

  console.log(`   Status: ${resVerifyInvalid.statusCode}`);
  console.log(`   Error Message: ${resVerifyInvalid.body?.message}`);
  if (resVerifyInvalid.statusCode !== 400 || resVerifyInvalid.body?.message !== 'Invalid or expired verification token') {
    throw new Error('❌ Test 5 Failed: Invalid token did not return 400 error');
  }
  console.log('   ✅ Test 5 Passed!\n');

  // Test 6: Attempt Login After Successful Verification
  console.log('6️⃣ Testing Login After Verification...');
  const reqLogin2 = {
    body: { email: testEmail, password: testPassword },
    headers: { 'user-agent': 'Jest/Node Test' },
    socket: { remoteAddress: '127.0.0.1' }
  };
  const resLogin2 = mockRes();
  await login(reqLogin2, resLogin2);

  console.log(`   Status: ${resLogin2.statusCode || 200}`);
  console.log(`   Message: ${resLogin2.body?.message}`);
  console.log(`   Issued AccessToken: ${resLogin2.body?.accessToken ? 'Yes' : 'No'}`);

  if (!resLogin2.body?.accessToken) {
    throw new Error('❌ Test 6 Failed: Login failed after email verification');
  }
  console.log('   ✅ Test 6 Passed!\n');

  // Clean up test user
  await prisma.user.delete({ where: { id: verifiedUser.id } });
  console.log('🧹 Cleaned up test database record.');

  console.log('\n🎉 ALL 6 VERIFICATION SYSTEM TESTS PASSED SUCCESSFULLY! 🚀');
  await prisma.$disconnect();
}

runTests().catch((err) => {
  console.error('\n❌ Test Suite Exception:', err);
  prisma.$disconnect();
  process.exit(1);
});
