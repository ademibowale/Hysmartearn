// backend/test_send_webhook.js
const crypto = require('crypto');
const http = require('http');

function sendSample() {
  const secret = process.env.QUESTN_WEBHOOK_SECRET || 'testsecret';
  const payload = {
    event: "payment_succeeded",
    data: {
      amount: "1.23",
      token: { address: "0xToken", decimals: 18 },
      from: "0xFrom",
      to: "0xTo"
    }
  };
  const raw = Buffer.from(JSON.stringify(payload));
  const h = crypto.createHmac('sha256', secret);
  h.update(raw);
  const sig = 'sha256=' + h.digest('hex');

  const options = {
    hostname: 'localhost',
    port: process.env.PORT || 3000,
    path: '/webhook/questn',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-questn-signature': sig,
      'Content-Length': raw.length
    }
  };

  const req = http.request(options, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    res.setEncoding('utf8');
    res.on('data', (chunk) => {
      console.log('BODY:', chunk);
    });
  });

  req.on('error', (e) => {
    console.error(`problem with request: ${e.message}`);
  });
  req.write(raw);
  req.end();
}

if (require.main === module) {
  sendSample();
}