// apiKeyAuth.js - simple API key middleware for admin endpoints
require('dotenv').config();
module.exports = function(req, res, next) {
  const header = req.headers['x-api-key'] || req.query.api_key;
  const expected = process.env.COMMISSIONS_ADMIN_API_KEY || 'change_me_to_secure_key';
  if (!header || header !== expected) {
    return res.status(401).json({ success: false, error: 'Unauthorized: invalid API key' });
  }
  next();
};
