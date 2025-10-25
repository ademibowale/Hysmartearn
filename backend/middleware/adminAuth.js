// backend/middleware/adminAuth.js
const admin = require('../firebaseAdmin').admin;
const allowedEnv = process.env.ADMIN_EMAILS || ''; // comma-separated admin emails

module.exports = async function adminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const cookieToken = req.cookies && req.cookies.admin_token ? req.cookies.admin_token : null;
    const idToken = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : (authHeader || cookieToken);
    if (!idToken) return res.status(401).json({ error: 'Missing id token' });
    if (!admin || !admin.auth) return res.status(500).json({ error: 'Firebase Admin not initialized' });
    const decoded = await admin.auth().verifyIdToken(idToken);
    // check custom claim 'admin' or email in ADMIN_EMAILS
    if (decoded.admin === true) {
      req.adminUser = decoded;
      return next();
    }
    const emails = allowedEnv.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
    if (emails.includes((decoded.email||'').toLowerCase())) {
      req.adminUser = decoded;
      return next();
    }
    return res.status(403).json({ error: 'Admin privileges required' });
  } catch (e) {
    console.error('adminAuth error', e.message);
    return res.status(401).json({ error: 'Invalid token' });
  }
};
