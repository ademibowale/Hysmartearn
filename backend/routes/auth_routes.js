// routes/auth.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const Revocation = require('../models/Revocation');
const { connect } = require('../db/mongo');
const { ethers } = require('ethers');
const sendgrid = require('@sendgrid/mail');

const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} = require('@simplewebauthn/server');

const { v4: uuidv4 } = require('uuid');

/* -------------------------------------------------------------------------- */
/*                               HELPER FUNCTIONS                             */
/* -------------------------------------------------------------------------- */

function renderEmailTemplate(lang, name, vars) {
  try {
    const tplPath = path.join(__dirname, '..', 'emails', 'templates', lang || 'en', `${name}.html`);
    if (!fs.existsSync(tplPath)) return null;
    let tpl = fs.readFileSync(tplPath, 'utf8');
    for (const k in vars) tpl = tpl.replace(`{{${k}}}`, vars[k]);
    return tpl;
  } catch (e) {
    console.error('Email template render error:', e);
    return null;
  }
}

// Mongo connection
connect().catch(e => console.error('MongoDB connection error:', e));

// Configure SendGrid
if (process.env.SENDGRID_API_KEY) {
  sendgrid.setApiKey(process.env.SENDGRID_API_KEY);
}

/* -------------------------------------------------------------------------- */
/*                              TOKEN MANAGEMENT                              */
/* -------------------------------------------------------------------------- */

const ACCESS_TOKEN_EXP = '3d'; // 3 days
const REFRESH_TOKEN_EXP_SECONDS = 30 * 24 * 60 * 60; // 30 days

function generateAccessToken(user) {
  const payload = {
    id: user._id.toString(),
    roles: user.roles || [],
    email: user.email
  };
  return jwt.sign(payload, process.env.JWT_SECRET || 'jwt_secret_example', { expiresIn: ACCESS_TOKEN_EXP });
}

async function generateRefreshToken(user) {
  const token = crypto.randomBytes(48).toString('hex');
  const expiresAt = Math.floor(Date.now() / 1000) + REFRESH_TOKEN_EXP_SECONDS;
  await new RefreshToken({ token, userId: user._id.toString(), expiresAt }).save();
  return token;
}

async function revokeRefreshToken(token) {
  await RefreshToken.updateOne({ token }, { $set: { revoked: true } });
}

async function isTokenRevoked(token) {
  const doc = await RefreshToken.findOne({ token }).lean();
  return !doc || doc.revoked || doc.expiresAt < Math.floor(Date.now() / 1000);
}

async function revokeJTI(jti, reason) {
  await new Revocation({ jti, reason }).save();
}

async function isJtiRevoked(jti) {
  const doc = await Revocation.findOne({ jti }).lean();
  return !!doc;
}

async function generateTokenPair(user) {
  const access = generateAccessToken(user);
  const refresh = await generateRefreshToken(user);
  return { access, refresh };
}

/* -------------------------------------------------------------------------- */
/*                               AUTH ROUTES                                  */
/* -------------------------------------------------------------------------- */

// Register
router.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, walletAddress } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, error: 'email and password required' });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ success: false, error: 'User exists' });

    const user = new User({ email, walletAddress });
    await user.setPassword(password);
    await user.save();

    const pair = await generateTokenPair(user);
    res.json({ success: true, token: pair });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Login
router.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ success: false, error: 'Invalid credentials' });

    const now = Math.floor(Date.now() / 1000);
    if (user.passwordChangeLockUntil && now < user.passwordChangeLockUntil)
      return res.status(403).json({ success: false, error: 'Login locked for 24 hours after password change' });

    const ok = await user.validatePassword(password);
    if (!ok)
      return res.status(400).json({ success: false, error: 'Invalid credentials' });

    const pair = await generateTokenPair(user);
    res.json({ success: true, token: pair });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Refresh
router.post('/api/auth/refresh', async (req, res) => {
  try {
    const { refresh } = req.body;
    if (!refresh)
      return res.status(400).json({ success: false, error: 'refresh required' });

    if (await isTokenRevoked(refresh))
      return res.status(401).json({ success: false, error: 'Invalid refresh token' });

    const doc = await RefreshToken.findOne({ token: refresh });
    if (!doc)
      return res.status(401).json({ success: false, error: 'Invalid refresh token' });

    const user = await User.findById(doc.userId);
    if (!user)
      return res.status(400).json({ success: false, error: 'User not found' });

    const access = generateAccessToken(user);
    res.json({ success: true, access });
  } catch (err) {
    console.error('Refresh error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Logout
router.post('/api/auth/logout', async (req, res) => {
  try {
    const { refresh } = req.body;
    if (refresh) await revokeRefreshToken(refresh);
    res.json({ success: true });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Forgot Password
router.post('/api/auth/forgot', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user)
      return res.json({ success: true, note: 'If account exists, a reset link has been sent' });

    const resetToken = jwt.sign(
      { id: user._id.toString() },
      process.env.JWT_SECRET || 'jwt_secret_example',
      { expiresIn: '1h' }
    );

    const resetLink = `${process.env.APP_URL || 'http://localhost:3000'}/reset?token=${resetToken}`;

    if (process.env.SENDGRID_API_KEY) {
      await sendgrid.send({
        to: email,
        from: process.env.SENDGRID_FROM || 'no-reply@hysmartearn.com',
        subject: 'HySmartEarn Password Reset',
        html: `<p>Reset your password: <a href="${resetLink}">${resetLink}</a></p>`
      });
    } else {
      console.log('Reset link (no SendGrid configured):', resetLink);
    }

    res.json({ success: true, note: 'If account exists, a reset link has been sent' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Reset Password
router.post('/api/auth/reset', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword)
      return res.status(400).json({ success: false, error: 'token and newPassword required' });

    const payload = jwt.verify(token, process.env.JWT_SECRET || 'jwt_secret_example');
    const user = await User.findById(payload.id);
    if (!user)
      return res.status(400).json({ success: false, error: 'Invalid token' });

    await user.setPassword(newPassword);
    user.passwordChangeLockUntil = Math.floor(Date.now() / 1000) + 24 * 60 * 60;
    await user.save();

    res.json({ success: true, note: 'Password changed. Login will be allowed after 24 hours.' });
  } catch (err) {
    console.error('Reset error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

/* -------------------------------------------------------------------------- */
/*                           WEBAUTHN (FIDO2) ROUTES                          */
/* -------------------------------------------------------------------------- */

const rpName = process.env.WEBAUTHN_RP_NAME || 'HySmartEarn';
const rpID = process.env.WEBAUTHN_RP_ID || 'localhost';
const origin = process.env.WEBAUTHN_ORIGIN || 'http://localhost:3000';

// Registration
router.post('/api/auth/webauthn/register/options', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ success: false, error: 'User not found' });

    const opts = generateRegistrationOptions({
      rpName,
      rpID,
      userID: user._id.toString(),
      userName: email,
      attestationType: 'none'
    });

    user.currentChallenge = opts.challenge;
    await user.save();
    res.json(opts);
  } catch (err) {
    console.error('WebAuthn register options error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Verification
router.post('/api/auth/webauthn/register/verify', async (req, res) => {
  try {
    const { email, attestation } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ success: false, error: 'User not found' });

    const expectedChallenge = user.currentChallenge;
    const verification = await verifyRegistrationResponse({
      response: attestation,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID
    });

    if (verification.verified) {
      user.webauthn = user.webauthn || [];
      user.webauthn.push({
        id: verification.registrationInfo.credentialID.toString('base64'),
        publicKey: verification.registrationInfo.credentialPublicKey.toString('base64')
      });
      await user.save();
      res.json({ success: true });
    } else {
      res.status(400).json({ success: false, error: 'Verification failed' });
    }
  } catch (err) {
    console.error('WebAuthn verify error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Login Options
router.post('/api/auth/webauthn/login/options', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ success: false, error: 'User not found' });

    const allowCredentials = (user.webauthn || []).map(c => ({
      id: Buffer.from(c.id, 'base64'),
      type: 'public-key'
    }));

    const opts = generateAuthenticationOptions({
      allowCredentials,
      userVerification: 'preferred'
    });

    user.currentChallenge = opts.challenge;
    await user.save();
    res.json(opts);
  } catch (err) {
    console.error('WebAuthn login options error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Login Verify
router.post('/api/auth/webauthn/login/verify', async (req, res) => {
  try {
    const { email, assertion } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ success: false, error: 'User not found' });

    const expectedChallenge = user.currentChallenge;
    const dbCred = (user.webauthn || [])[0];
    if (!dbCred)
      return res.status(400).json({ success: false, error: 'No credential registered' });

    const verification = await verifyAuthenticationResponse({
      response: assertion,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      authenticator: {
        credentialPublicKey: Buffer.from(dbCred.publicKey, 'base64'),
        credentialID: Buffer.from(dbCred.id, 'base64'),
        counter: dbCred.counter || 0
      }
    });

    if (verification.verified) {
      dbCred.counter = verification.authenticationInfo.newCounter;
      await user.save();

      const pair = await generateTokenPair(user);
      res.json({ success: true, token: pair });
    } else {
      res.status(400).json({ success: false, error: 'Authentication failed' });
    }
  } catch (err) {
    console.error('WebAuthn login verify error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;



// const express = require('express');
// const router = express.Router();
// const jwt = require('jsonwebtoken');
// const mongoose = require('mongoose');
// const crypto = require('crypto');
// const User = require('../models/User');
// const RefreshToken = require('../models/RefreshToken');
// const Revocation = require('../models/Revocation');
// const { connect } = require('../db/mongo');
// const { ethers } = require('ethers');
// const sendgrid = require('@sendgrid/mail');
// const { generateRegistrationOptions, verifyRegistrationResponse, generateAuthenticationOptions, verifyAuthenticationResponse } = require('@simplewebauthn/server');
// const { v4: uuidv4 } = require('uuid');
// require('dotenv').config();
// const fs = require('fs');
// const path = require('path');
// function renderEmailTemplate(lang, name, vars) {
//   try {
//     const tplPath = path.join(__dirname, '..', 'emails', 'templates', lang || 'en', name + '.html');
//     if (!fs.existsSync(tplPath)) return null;
//     let tpl = fs.readFileSync(tplPath, 'utf8');
//     for (const k in vars) tpl = tpl.replace('{{' + k + '}}', vars[k]);
//     return tpl;
//   } catch(e) { return null; }
// }

// connect().catch(e => console.error('mongo connect err', e));

// // Configure SendGrid (if API key present)
// if (process.env.SENDGRID_API_KEY) {
//   sendgrid.setApiKey(process.env.SENDGRID_API_KEY);
// }

// // JWT helpers
// const ACCESS_TOKEN_EXP = '3d'; // access token expiry
// const REFRESH_TOKEN_EXP_SECONDS = 30 * 24 * 60 * 60; // 30 days
// function generateAccessToken(user) {
//   const payload = { id: user._id.toString(), roles: user.roles || [], email: user.email };
//   const token = jwt.sign(payload, process.env.JWT_SECRET || 'jwt_secret_example', { expiresIn: ACCESS_TOKEN_EXP });
//   return token;
// }
// async function generateRefreshToken(user) {
//   const token = crypto.randomBytes(48).toString('hex');
//   const expiresAt = Math.floor(Date.now()/1000) + REFRESH_TOKEN_EXP_SECONDS;
//   const rt = new RefreshToken({ token, userId: user._id.toString(), expiresAt });
//   await rt.save();
//   return token;
// }
// async function revokeRefreshToken(token) {
//   await RefreshToken.updateOne({ token }, { $set: { revoked: true } });
// }
// async function isTokenRevoked(token) {
//   const doc = await RefreshToken.findOne({ token }).lean();
//   return !doc || doc.revoked || doc.expiresAt < Math.floor(Date.now()/1000);
// }
// async function revokeJTI(jti, reason) {
//   const r = new Revocation({ jti, reason });
//   await r.save();
// }
// async function isJtiRevoked(jti) {
//   const doc = await Revocation.findOne({ jti }).lean();
//   return !!doc;
// }

// // Helper: generate access + refresh pair
// async function generateTokenPair(user) {
//   const access = generateAccessToken(user);
//   const refresh = await generateRefreshToken(user);
//   return { access, refresh };
// }

// // Register endpoint (email/password)
// router.post('/api/auth/register', async (req, res) => {
//   try {
//     const { email, password, walletAddress } = req.body;
//     if (!email || !password) return res.status(400).json({ success: false, error: 'email and password required' });
//     const existing = await User.findOne({ email });
//     if (existing) return res.status(400).json({ success: false, error: 'User exists' });
//     const u = new User({ email, walletAddress });
//     await u.setPassword(password);
//     await u.save();
//     const pair = await generateTokenPair(u);
//     res.json({ success: true, token: pair });
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// // Login endpoint
// router.post('/api/auth/login', async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const u = await User.findOne({ email });
//     if (!u) return res.status(400).json({ success: false, error: 'Invalid credentials' });
//     const now = Math.floor(Date.now()/1000);
//     if (u.passwordChangeLockUntil && now < u.passwordChangeLockUntil) {
//       return res.status(403).json({ success: false, error: 'Login locked for 24 hours after password change' });
//     }
//     const ok = await u.validatePassword(password);
//     if (!ok) return res.status(400).json({ success: false, error: 'Invalid credentials' });
//     const pair = await generateTokenPair(u);
//     res.json({ success: true, token: pair });
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// // Refresh token endpoint
// router.post('/api/auth/refresh', async (req, res) => {
//   try {
//     const { refresh } = req.body;
//     if (!refresh) return res.status(400).json({ success: false, error: 'refresh required' });
//     if (await isTokenRevoked(refresh)) return res.status(401).json({ success: false, error: 'Invalid refresh token' });
//     const doc = await RefreshToken.findOne({ token: refresh });
//     if (!doc) return res.status(401).json({ success: false, error: 'Invalid refresh token' });
//     const user = await User.findById(doc.userId);
//     if (!user) return res.status(400).json({ success: false, error: 'User not found' });
//     const access = generateAccessToken(user);
//     res.json({ success: true, access });
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// // Logout / revoke refresh token
// router.post('/api/auth/logout', async (req, res) => {
//   try {
//     const { refresh } = req.body;
//     if (refresh) await revokeRefreshToken(refresh);
//     res.json({ success: true });
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// // Forgot password - send reset link using SendGrid
// router.post('/api/auth/forgot', async (req, res) => {
//   try {
//     const { email } = req.body;
//     const u = await User.findOne({ email });
//     // Always respond success to not leak accounts
//     if (!u) return res.json({ success: true, note: 'If account exists, a reset link has been sent' });
//     const resetToken = jwt.sign({ id: u._id.toString() }, process.env.JWT_SECRET || 'jwt_secret_example', { expiresIn: '1h' });
//     const resetLink = (process.env.APP_URL || 'http://localhost:3000') + '/reset?token=' + resetToken;
//     if (process.env.SENDGRID_API_KEY) {
//       await sendgrid.send({
//         to: email,
//         from: process.env.SENDGRID_FROM || 'no-reply@hysmartearn.com',
//         subject: 'HySmartEarn password reset',
//         text: `Reset your password: ${resetLink}`,
//         html: `<p>Reset your password: <a href="${resetLink}">${resetLink}</a></p>`
//       });
//     } else {
//       console.log('Reset link (no SendGrid configured):', resetLink);
//     }
//     res.json({ success: true, note: 'If account exists, a reset link has been sent' });
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// // Reset password - sets password and enforces 24h lock
// router.post('/api/auth/reset', async (req, res) => {
//   try {
//     const { token, newPassword } = req.body;
//     if (!token || !newPassword) return res.status(400).json({ success: false, error: 'token and newPassword required' });
//     const payload = jwt.verify(token, process.env.JWT_SECRET || 'jwt_secret_example');
//     const u = await User.findById(payload.id);
//     if (!u) return res.status(400).json({ success: false, error: 'Invalid token' });
//     await u.setPassword(newPassword);
//     await u.save();
//     res.json({ success: true, note: 'Password changed. Login will be allowed after 24 hours.' });
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// // WebAuthn registration options
// const rpName = process.env.WEBAUTHN_RP_NAME || 'HySmartEarn';
// const rpID = process.env.WEBAUTHN_RP_ID || 'localhost';
// const origin = process.env.WEBAUTHN_ORIGIN || 'http://localhost:3000';

// router.post('/api/auth/webauthn/register/options', async (req, res) => {
//   try {
//     const { email } = req.body;
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ success: false, error: 'User not found' });
//     const userId = user._id.toString();
//     const opts = generateRegistrationOptions({
//       rpName,
//       rpID,
//       userID: userId,
//       userName: email,
//       attestationType: 'none'
//     });
//     // store challenge in user session or DB for verification (here: temp store in user record)
//     user.currentChallenge = opts.challenge;
//     await user.save();
//     res.json(opts);
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// router.post('/api/auth/webauthn/register/verify', async (req, res) => {
//   try {
//     const { email, attestation } = req.body;
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ success: false, error: 'User not found' });
//     const expectedChallenge = user.currentChallenge;
//     const verification = await verifyRegistrationResponse({ response: attestation, expectedChallenge, expectedOrigin: origin, expectedRPID: rpID });
//     if (verification.verified) {
//       // save credential public key / id to user record (simplified)
//       user.webauthn = user.webauthn || [];
//       user.webauthn.push({ id: verification.registrationInfo.credentialID.toString('base64'), publicKey: verification.registrationInfo.credentialPublicKey.toString('base64') });
//       await user.save();
//       res.json({ success: true });
//     } else {
//       res.status(400).json({ success: false, error: 'Verification failed' });
//     }
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// // WebAuthn login options
// router.post('/api/auth/webauthn/login/options', async (req, res) => {
//   try {
//     const { email } = req.body;
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ success: false, error: 'User not found' });
//     const allowCredentials = (user.webauthn || []).map(c => ({ id: Buffer.from(c.id, 'base64'), type: 'public-key' }));
//     const opts = generateAuthenticationOptions({ allowCredentials, userVerification: 'preferred' });
//     user.currentChallenge = opts.challenge;
//     await user.save();
//     res.json(opts);
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// router.post('/api/auth/webauthn/login/verify', async (req, res) => {
//   try {
//     const { email, assertion } = req.body;
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ success: false, error: 'User not found' });
//     const expectedChallenge = user.currentChallenge;
//     const dbCred = (user.webauthn || [])[0];
//     if (!dbCred) return res.status(400).json({ success: false, error: 'No credential registered' });
//     const verification = await verifyAuthenticationResponse({
//       response: assertion,
//       expectedChallenge,
//       expectedOrigin: origin,
//       expectedRPID: rpID,
//       authenticator: {
//         credentialPublicKey: Buffer.from(dbCred.publicKey, 'base64'),
//         credentialID: Buffer.from(dbCred.id, 'base64'),
//         counter: dbCred.counter || 0
//       }
//     });
//     if (verification.verified) {
//       // update counter
//       dbCred.counter = verification.authenticationInfo.newCounter;
//       await user.save();
//       const pair = await generateTokenPair(user);
//       res.json({ success: true, token: pair });
//     } else {
//       res.status(400).json({ success: false, error: 'Authentication failed' });
//     }
//   } catch (err) {
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

// module.exports = router;
