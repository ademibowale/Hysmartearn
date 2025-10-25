// affiliate_stubs.js - placeholder routes for affiliate partners
const express = require('express');
const router = express.Router();

// 1inch swap quote stub
router.get('/api/affiliate/1inch/quote', (req, res) => {
  // expected query: ?fromToken=0x...&toToken=0x...&amount=...
  res.json({ success: true, provider: '1inch', quote: null, note: 'This is a stub - integrate 1inch API' });
});

// Compound balances stub
router.get('/api/affiliate/compound/balance', (req, res) => {
  res.json({ success: true, provider: 'Compound', data: null, note: 'Stub - integrate Compound' });
});

// Yearn vaults stub
router.get('/api/affiliate/yearn/vaults', (req, res) => {
  res.json({ success: true, provider: 'Yearn', data: null, note: 'Stub - integrate Yearn' });
});

// QuestN stub
router.get('/api/affiliate/questn/tasks', (req, res) => {
  res.json({ success: true, provider: 'QuestN', tasks: [], note: 'Stub - integrate QuestN' });
});

module.exports = router;
