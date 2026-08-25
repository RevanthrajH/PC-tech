import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import {
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  extractClientInfo,
  logUserActivity
} from '../middleware/authMiddleware';
import { generateVerificationToken, isTokenExpired, hashToken } from '../utils/tokenGenerator';
import { emailService } from '../services/emailService';

const prisma = new PrismaClient();
const BCRYPT_SALT_ROUNDS = 12;

// Helper to generate Tokens
function generateTokens(user: { id: string; email: string; role: string }) {
  const payload = { id: user.id, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, JWT_ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}

/**
 * 1. REGISTRATION FLOW
 * POST /api/auth/register
 */
export async function register(req: Request, res: Response) {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ status: 'ERROR', message: 'Name, email, and password are required' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      return res.status(400).json({ status: 'ERROR', message: 'Email address is already registered' });
    }

    // 1. Hash password using bcrypt
    const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    // 2. Generate secure random verification token expiring in 15 minutes
    const { token: verificationToken, expiresAt: verificationTokenExpiry } = generateVerificationToken(15);

    // 3. Save User in PostgreSQL with emailVerified = false and stored token/expiry
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        phone: phone || null,
        role: email.toLowerCase().endsWith('@admin.com') ? 'ADMIN' : 'USER',
        emailVerified: false,
        verificationToken,
        verificationTokenExpiry,
        profile: {
          create: {
            preferredLanguage: 'en',
            budgetPreference: 'MID_RANGE',
            favoriteBrand: 'ANY'
          }
        }
      },
      include: {
        profile: true
      }
    });

    // 4. Send verification email automatically
    await emailService.sendVerificationEmail(user.email, user.name, verificationToken);

    const clientInfo = extractClientInfo(req);
    await logUserActivity(prisma, user.id, 'User Registered (Pending Email Verification)', clientInfo.ipAddress);

    return res.status(201).json({
      status: 'SUCCESS',
      message: 'Registration successful! A verification email has been sent to your inbox. Please verify your email address to log in.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified
      }
    });
  } catch (error: any) {
    console.error('Register Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to register user', error: error.message });
  }
}

/**
 * 2. VERIFY EMAIL API
 * GET /api/auth/verify-email?token=...
 */
export async function verifyEmail(req: Request, res: Response) {
  try {
    const token = req.query.token as string;

    if (!token) {
      return res.status(400).json({
        status: 'ERROR',
        message: 'Verification token is required'
      });
    }

    // Validate token by looking up user in DB
    const user = await prisma.user.findFirst({
      where: {
        verificationToken: token
      }
    });

    if (!user) {
      return res.status(400).json({
        status: 'ERROR',
        message: 'Invalid or expired verification token'
      });
    }

    // Check whether token has expired (15 minutes limit)
    if (isTokenExpired(user.verificationTokenExpiry)) {
      return res.status(400).json({
        status: 'ERROR',
        message: 'Invalid or expired verification token'
      });
    }

    // If valid:
    // - Set emailVerified = true
    // - Remove verificationToken
    // - Remove verificationTokenExpiry
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        verificationToken: null,
        verificationTokenExpiry: null
      }
    });

    const clientInfo = extractClientInfo(req);
    await logUserActivity(prisma, user.id, 'Email Address Verified Successfully', clientInfo.ipAddress);

    return res.status(200).json({
      status: 'SUCCESS',
      message: 'Your email address has been successfully verified! You can now log in to your account.'
    });
  } catch (error: any) {
    console.error('Verify Email Error:', error);
    return res.status(500).json({
      status: 'ERROR',
      message: 'Internal server error during email verification',
      error: error.message
    });
  }
}

/**
 * 3. LOGIN PROTECTION
 * POST /api/auth/login
 */
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ status: 'ERROR', message: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { profile: true }
    });

    if (!user) {
      return res.status(401).json({ status: 'ERROR', message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ status: 'ERROR', message: 'Invalid email or password' });
    }

    // LOGIN PROTECTION: Check if emailVerified is true
    if (!user.emailVerified) {
      return res.status(403).json({
        status: 'ERROR',
        message: 'Please verify your email before logging in.'
      });
    }

    // Issue JWT access & refresh tokens upon successful verified login
    const { accessToken, refreshToken } = generateTokens(user);
    const refreshTokenHash = hashToken(refreshToken);
    const clientInfo = extractClientInfo(req);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.userSession.create({
      data: {
        userId: user.id,
        refreshTokenHash,
        ipAddress: clientInfo.ipAddress,
        deviceName: clientInfo.deviceName,
        browser: clientInfo.browser,
        operatingSystem: clientInfo.operatingSystem,
        expiresAt
      }
    });

    await logUserActivity(prisma, user.id, `User Signed In (${clientInfo.browser} on ${clientInfo.operatingSystem})`, clientInfo.ipAddress);

    return res.json({
      status: 'SUCCESS',
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profileImage: user.profileImage,
        emailVerified: user.emailVerified,
        profile: user.profile
      }
    });
  } catch (error: any) {
    console.error('Login Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to authenticate user', error: error.message });
  }
}

/**
 * 4. RESEND VERIFICATION EMAIL
 * POST /api/auth/resend-verification
 */
export async function resendVerification(req: Request, res: Response) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ status: 'ERROR', message: 'Email address is required' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    // If user non-existent or already verified
    if (!user) {
      return res.status(400).json({ status: 'ERROR', message: 'No account found with this email address' });
    }

    if (user.emailVerified) {
      return res.status(400).json({ status: 'ERROR', message: 'This email address is already verified. Please log in.' });
    }

    // Generate new verification token and update 15-min expiry time
    const { token: newVerificationToken, expiresAt: newExpiry } = generateVerificationToken(15);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        verificationToken: newVerificationToken,
        verificationTokenExpiry: newExpiry
      }
    });

    // Send new verification email
    await emailService.sendVerificationEmail(user.email, user.name, newVerificationToken);

    const clientInfo = extractClientInfo(req);
    await logUserActivity(prisma, user.id, 'Resent Email Verification Link', clientInfo.ipAddress);

    return res.status(200).json({
      status: 'SUCCESS',
      message: 'A new verification link has been sent to your email address. It will expire in 15 minutes.'
    });
  } catch (error: any) {
    console.error('Resend Verification Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to resend verification email', error: error.message });
  }
}

/**
 * POST /api/auth/logout
 */
export async function logout(req: any, res: Response) {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      const refreshTokenHash = hashToken(refreshToken);
      await prisma.userSession.deleteMany({
        where: { refreshTokenHash }
      });
    }

    if (req.user?.id) {
      const clientInfo = extractClientInfo(req);
      await logUserActivity(prisma, req.user.id, 'User Signed Out', clientInfo.ipAddress);
    }

    return res.json({ status: 'SUCCESS', message: 'Logout successful' });
  } catch (error: any) {
    console.error('Logout Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Logout failed' });
  }
}

/**
 * POST /api/auth/refresh
 */
export async function refresh(req: Request, res: Response) {
  try {
    const { refreshToken } = req.body;

    let payload: any;
    try {
      payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(401).json({ status: 'ERROR', message: 'Invalid or expired refresh token' });
    }

    const refreshTokenHash = hashToken(refreshToken);
    const session = await prisma.userSession.findFirst({
      where: { refreshTokenHash }
    });

    if (!session || new Date() > session.expiresAt) {
      return res.status(401).json({ status: 'ERROR', message: 'Session expired or invalidated' });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      include: { profile: true }
    });

    if (!user) {
      return res.status(401).json({ status: 'ERROR', message: 'User non-existent' });
    }

    if (!user.emailVerified) {
      return res.status(403).json({ status: 'ERROR', message: 'Please verify your email before logging in.' });
    }

    const newTokens = generateTokens(user);
    const newRefreshTokenHash = hashToken(newTokens.refreshToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.userSession.update({
      where: { id: session.id },
      data: {
        refreshTokenHash: newRefreshTokenHash,
        expiresAt
      }
    });

    return res.json({
      status: 'SUCCESS',
      message: 'Token refreshed successfully',
      accessToken: newTokens.accessToken,
      refreshToken: newTokens.refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profileImage: user.profileImage,
        emailVerified: user.emailVerified,
        profile: user.profile
      }
    });
  } catch (error: any) {
    console.error('Refresh Token Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Token refresh failed' });
  }
}

/**
 * POST /api/auth/forgot-password
 */
export async function forgotPassword(req: Request, res: Response) {
  try {
    const { email } = req.body;

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      return res.json({ status: 'SUCCESS', message: 'If the email exists, a password reset link has been generated' });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt
      }
    });

    const clientInfo = extractClientInfo(req);
    await logUserActivity(prisma, user.id, 'Password Reset Requested', clientInfo.ipAddress);

    return res.json({
      status: 'SUCCESS',
      message: 'Password reset token generated successfully',
      resetToken: rawToken,
      expiresAt
    });
  } catch (error: any) {
    console.error('Forgot Password Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to process forgot password request' });
  }
}

/**
 * POST /api/auth/reset-password
 */
export async function resetPassword(req: Request, res: Response) {
  try {
    const { token, newPassword } = req.body;

    const tokenHash = hashToken(token);
    const resetRecord = await prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        used: false
      },
      include: { user: true }
    });

    if (!resetRecord || new Date() > resetRecord.expiresAt) {
      return res.status(400).json({ status: 'ERROR', message: 'Invalid or expired password reset token' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);

    await prisma.user.update({
      where: { id: resetRecord.userId },
      data: { password: hashedPassword }
    });

    await prisma.passwordResetToken.update({
      where: { id: resetRecord.id },
      data: { used: true }
    });

    await prisma.userSession.deleteMany({
      where: { userId: resetRecord.userId }
    });

    const clientInfo = extractClientInfo(req);
    await logUserActivity(prisma, resetRecord.userId, 'Password Successfully Reset', clientInfo.ipAddress);

    return res.json({ status: 'SUCCESS', message: 'Password has been reset successfully. Please log in with your new password.' });
  } catch (error: any) {
    console.error('Reset Password Error:', error);
    return res.status(500).json({ status: 'ERROR', message: 'Failed to reset password' });
  }
}

module.exports = {
  register,
  verifyEmail,
  login,
  resendVerification,
  logout,
  refresh,
  forgotPassword,
  resetPassword
};
