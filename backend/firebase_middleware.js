
/**
 * Firebase ID token verification middleware stub.
 * Put your Firebase service account JSON content path in FIREBASE_SERVICE_ACCOUNT JSON string or file path.
 * It uses firebase-admin to verify ID tokens from Authorization: Bearer <idToken> headers.
 */
const admin = require('firebase-admin');
if(process.env.FIREBASE_SERVICE_ACCOUNT_JSON){
  try{ admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)) }); }
  catch(e){ console.warn('Firebase init failed', e.message); }
} else if(process.env.FIREBASE_SERVICE_ACCOUNT_PATH){
  try{ admin.initializeApp({ credential: admin.credential.cert(require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH)) }); }
  catch(e){ console.warn('Firebase init failed', e.message); }
} else {
  // not initialized; admin.verifyIdToken will fail
  console.warn('Firebase service account not provided; admin endpoints will not verify tokens');
}

async function verifyFirebaseToken(req, res, next){
  const auth = req.headers.authorization || '';
  if(auth.startsWith('Bearer ')){
    const idToken = auth.split('Bearer ')[1];
    try{
      const decoded = await admin.auth().verifyIdToken(idToken);
      req.user = decoded;
      return next();
    }catch(e){ console.warn('Firebase token verify failed', e.message); return res.status(401).json({ ok:false, message:'Invalid Firebase token' }); }
  }
  return res.status(401).json({ ok:false, message:'Missing Firebase ID token' });
}

module.exports = { verifyFirebaseToken };
