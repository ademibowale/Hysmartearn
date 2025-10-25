// firebaseAdmin.js - initialize Firebase Admin SDK if service account provided in env
const admin = require('firebase-admin');

function initAdmin() {
  try {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 && process.env.FIREBASE_SERVICE_ACCOUNT_BASE64.trim().length>10) {
      const sa = JSON.parse(Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64').toString('utf8'));
      admin.initializeApp({ credential: admin.credential.cert(sa) });
      console.log('Firebase Admin initialized');
      return admin;
    } else {
      console.log('FIREBASE_SERVICE_ACCOUNT_BASE64 not set; Firebase Admin not initialized');
      return null;
    }
  } catch (e) {
    console.error('Failed to initialize Firebase Admin', e.message);
    return null;
  }
}

module.exports = { initAdmin, admin };
