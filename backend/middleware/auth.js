const jwt = require('jsonwebtoken');
require('dotenv').config();

function auth(requiredRoles = []) {
  return function(req, res, next) {
    const authHeader = req.headers['authorization'] || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, error: 'Missing token' });
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET || 'jwt_secret_example');
      req.user = payload;
      // check token expiry and session rules handled via jwt expiry (see login)
      if (requiredRoles.length > 0) {
        const roles = payload.roles || [];
        const has = requiredRoles.some(r => roles.includes(r));
        if (!has) return res.status(403).json({ success: false, error: 'Forbidden' });
      }
      next();
    } catch (err) {
      return res.status(401).json({ success: false, error: 'Invalid token' });
    }
  }
}

module.exports = auth;
