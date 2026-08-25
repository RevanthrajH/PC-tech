const crypto = require('crypto');

/**
 * Token Generator Utility (JavaScript runtime module)
 * Handles cryptographically secure random token generation and expiry management
 */

function generateVerificationToken(expiryMinutes = 15) {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  return {
    token,
    tokenHash,
    expiresAt
  };
}

function isTokenExpired(expiryDate) {
  if (!expiryDate) return true;
  const expiryTime = new Date(expiryDate).getTime();
  return Date.now() > expiryTime;
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = {
  generateVerificationToken,
  isTokenExpired,
  hashToken
};
