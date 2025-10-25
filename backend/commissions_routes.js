const express = require('express');
const router = express.Router();
const apiKeyAuth = require('./middleware/apiKeyAuth');
const { init, recordAffiliateEvent, recordTaskCompletion, processPayouts } = require('./commissions_mongo');

// initialize DB connection when module loads
init().catch(e => console.error('Mongo init failed', e));

router.post('/api/affiliate/event', async (req, res) => {
  try {
    const ev = req.body;
    const recorded = await recordAffiliateEvent(ev);
    res.json({ success: true, recorded });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/api/tasks/complete', async (req, res) => {
  try {
    const task = req.body;
    const out = await recordTaskCompletion(task);
    res.json({ success: true, out });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Protect this endpoint with API key middleware
router.post('/api/commissions/process', apiKeyAuth, async (req, res) => {
  try {
    const out = await processPayouts();
    res.json({ success: true, out });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
