import crypto from 'crypto';

/**
 * Token Generator Utility
 * Handles cryptographically secure random token generation and expiry management
 */

export interface TokenPair {
  token: string;
  tokenHash: string;
  expiresAt: Date;
}

/**
 * Generates a cryptographically secure random verification token (64-char hex)
 * and an expiry timestamp set 15 minutes into the future.
 */
export function generateVerificationToken(expiryMinutes: number = 15): TokenPair {
  // Generate 32 bytes (256 bits) of entropy -> 64 hex characters
  const token = crypto.randomBytes(32).toString('hex');
  
  // Create a SHA-256 hash of the token for storage comparison if desired
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  // Expiry time default: 15 minutes from current UTC timestamp
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  return {
    token,
    tokenHash,
    expiresAt
  };
}

/**
 * Validates whether a token expiry Date has passed.
 */
export function isTokenExpired(expiryDate: Date | string | null): boolean {
  if (!expiryDate) return true;
  const expiryTime = new Date(expiryDate).getTime();
  return Date.now() > expiryTime;
}

/**
 * Hashes an arbitrary token string using SHA-256.
 */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = {
  generateVerificationToken,
  isTokenExpired,
  hashToken
};
