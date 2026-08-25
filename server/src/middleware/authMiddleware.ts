import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';

export const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'pc_builder_ai_access_secret_2026_x8934';
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'pc_builder_ai_refresh_secret_2026_z9401';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    [key: string]: any;
  };
}

/**
 * Validates JWT Access Token from Authorization header
 */
export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_ACCESS_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(401).json({ message: 'Invalid or expired access token' });
    }
    req.user = user;
    next();
  });
}

/**
 * Enforces admin authorization for sensitive routes
 */
export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin privileges required' });
  }
  next();
}

/**
 * Rate Limiter for Resend Verification Endpoint
 * Strict limit: Maximum 3 emails every 10 minutes per IP / client
 */
export const resendVerificationRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 3, // Limit each IP/client to 3 requests per 10 min window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'ERROR',
    message: 'Too many email verification requests. Maximum 3 emails allowed every 10 minutes. Please wait before trying again.'
  }
});

/**
 * Extracts device, OS, browser and IP information for audit logging
 */
export function extractClientInfo(req: Request) {
  const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket?.remoteAddress || '127.0.0.1';
  const userAgent = req.headers['user-agent'] || 'Unknown Device';

  let browser = 'Web Browser';
  if (userAgent.includes('Chrome')) browser = 'Chrome';
  else if (userAgent.includes('Firefox')) browser = 'Firefox';
  else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) browser = 'Safari';
  else if (userAgent.includes('Edg')) browser = 'Edge';

  let operatingSystem = 'Unknown OS';
  if (userAgent.includes('Windows')) operatingSystem = 'Windows';
  else if (userAgent.includes('Macintosh') || userAgent.includes('Mac OS')) operatingSystem = 'macOS';
  else if (userAgent.includes('Linux')) operatingSystem = 'Linux';
  else if (userAgent.includes('Android')) operatingSystem = 'Android';
  else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) operatingSystem = 'iOS';

  const deviceName = userAgent.includes('Mobile') ? 'Mobile Device' : 'Desktop Workstation';

  return { ipAddress, userAgent, browser, operatingSystem, deviceName };
}

/**
 * Log user activity into PostgreSQL ActivityLog
 */
export async function logUserActivity(prisma: any, userId: string, activity: string, ipAddress: string = '127.0.0.1') {
  try {
    await prisma.activityLog.create({
      data: {
        userId,
        activity,
        ipAddress
      }
    });
  } catch (err: any) {
    console.error('Failed to log user activity:', err.message);
  }
}

module.exports = {
  authenticateToken,
  requireAdmin,
  resendVerificationRateLimiter,
  extractClientInfo,
  logUserActivity,
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET
};
