// server/webhookHandler.js
const fs = require('fs');
const { verifyHmac } = require('./utils/hmacVerify');
const { toBaseUnits, fromBaseUnits } = require('./utils/tokenUtils');

function parseQuestNPayload(payload) {
  // Example parsing — adapt to the actual QuestN payload structure
  // We'll support: { event: "...", data: { amount, token: { address, decimals }, to, from } }
  const evt = payload.event || payload.type || 'unknown';
  const data = payload.data || payload.payload || payload;
  const amount = data.amount;
  const token = (data.token && { address: data.token.address, decimals: data.token.decimals }) || { address: null, decimals: 18 };
  return { event: evt, amount, token, to: data.to, from: data.from, raw: data };
}

// Express-style handler example
async function handleWebhook(req, res) {
  const secret = process.env.QUESTN_WEBHOOK_SECRET || '';
  const signature = req.headers['x-questn-signature'] || req.headers['x-signature'] || req.headers['signature'];
  const payloadBuffer = req.rawBody || Buffer.from(JSON.stringify(req.body));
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
  // Example: convert amount to base units using decimals
  if (parsed.amount != null) {
    parsed.amountBase = toBaseUnits(parsed.amount.toString(), parsed.token.decimals || 18);
  }
  // TODO: handle event types...
  // Log to file for demo
  fs.appendFileSync('webhook_events.log', JSON.stringify({ parsed, time: new Date().toISOString() }) + '\\n');
  return res.status(200).send({ received: true });
}

module.exports = { handleWebhook, parseQuestNPayload };