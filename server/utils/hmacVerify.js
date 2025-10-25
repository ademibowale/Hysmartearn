// server/utils/hmacVerify.js
const crypto = require('crypto');

function verifyHmac(secret, payloadBuffer, signatureHeader) {
  // signatureHeader expected in format: sha256=hex
  if (!signatureHeader || !secret) return false;
  const [algo, sig] = signatureHeader.split('=');
  if (!algo || !sig) return false;
  const h = crypto.createHmac(algo.replace('sha', 'sha'), secret);
  h.update(payloadBuffer);
  const digest = h.digest('hex');
  // use timingSafeEqual
  const bufSig = Buffer.from(sig, 'hex');
  const bufDigest = Buffer.from(digest, 'hex');
  if (bufSig.length !== bufDigest.length) return false;
  return crypto.timingSafeEqual(bufSig, bufDigest);
}

module.exports = { verifyHmac };