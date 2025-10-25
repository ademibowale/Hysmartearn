// webhook_verifiers.js - examples for verifying webhook payloads from partners using HMAC
const crypto = require('crypto');
require('dotenv').config();

// Example: verify HMAC-SHA256 signature header "x-signature" using shared secret
function verifyHmacSha256(rawBody, signature, secretEnvKey) {
  const secret = process.env[secretEnvKey];
  if (!secret) return false;
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(rawBody, 'utf8');
  const digest = hmac.digest('hex');
  // signature may be prefixed like "sha256=..." - normalize
  const sig = (signature || '').replace(/^sha256=/, '');
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(sig));
}

module.exports = { verifyHmacSha256 };
