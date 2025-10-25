// webhook_examples.js - example webhook endpoints showing verification usage
const express = require('express');
const router = express.Router();
const rawBody = require('body-parser').raw({ type: '*/*' });
const { verifyHmacSha256 } = require('./utils/webhook_verifiers');

// Example: 1inch webhook verifying signature header 'x-signature' using env SECRET_1INCH
router.post('/webhook/1inch', rawBody, (req, res) => {
  const sig = req.headers['x-signature'] || '';
  const ok = verifyHmacSha256(req.body.toString('utf8'), sig, 'SECRET_1INCH');
  if (!ok) return res.status(401).json({ success: false, error: 'Invalid signature' });
  // parse JSON and process...
  let payload = {};
  try { payload = JSON.parse(req.body.toString('utf8')); } catch (e) {}
  // record event etc.
  res.json({ success: true, received: payload });
});

module.exports = router;
