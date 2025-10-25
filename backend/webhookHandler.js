// backend/webhookHandler.js
const fs = require('fs');
const crypto = require('crypto');
const BigNumber = require('bignumber.js');

/**
 * Verify HMAC signature in header.
 * Expected signature formats like: sha256=<hex>
 */
function verifyHmac(secret, payloadBuffer, signatureHeader) {
  if (!signatureHeader || !secret) return false;
  const parts = signatureHeader.split('=');
  if (parts.length !== 2) return false;
  const algo = parts[0];
  const sig = parts[1];
  const h = crypto.createHmac(algo, secret);
  h.update(payloadBuffer);
  const digest = h.digest('hex');
  try {
    const bufSig = Buffer.from(sig, 'hex');
    const bufDigest = Buffer.from(digest, 'hex');
    if (bufSig.length !== bufDigest.length) return false;
    return crypto.timingSafeEqual(bufSig, bufDigest);
  } catch (e) {
    return false;
  }
}

function parseQuestNPayload(payload) {
  // Generic parser - adapt fields based on QuestN actual shape
  const evt = payload.event || payload.type || 'unknown';
  const data = payload.data || payload.payload || payload;
  const token = (data.token && { address: data.token.address, decimals: data.token.decimals }) || { address: null, decimals: 18 };
  const amount = data.amount;
  return { event: evt, amount, token, to: data.to, from: data.from, raw: data };
}

async function handleWebhook(req, res) {
  const secret = process.env.QUESTN_WEBHOOK_SECRET || '';
  const signature = req.headers['x-questn-signature'] || req.headers['x-signature'] || req.headers['signature'];
  const payloadBuffer = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));
  const ok = verifyHmac(secret, payloadBuffer, signature);
  if (!ok) {
    return res.status(401).send({ error: 'Invalid signature' });
  }
  let payload;
  try {
    payload = typeof req.body === 'object' ? req.body : JSON.parse(payloadBuffer.toString());
  } catch (e) {
    return res.status(400).send({ error: 'Invalid JSON' });
  }
  const parsed = parseQuestNPayload(payload);
  if (parsed.amount != null) {
    const bn = new BigNumber(parsed.amount).multipliedBy(new BigNumber(10).pow(parsed.token.decimals || 18));
    parsed.amountBase = bn.integerValue(BigNumber.ROUND_FLOOR).toFixed(0);
  }
  // Append to a local log for visibility. Adapt to your event processing.
  try {
    fs.appendFileSync('webhook_events.log', JSON.stringify({ parsed, time: new Date().toISOString() }) + '\\n');
  } catch (e) {
    // ignore logging errors
  }
  return res.status(200).send({ received: true });
}

module.exports = { handleWebhook, parseQuestNPayload, verifyHmac };