const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const commissions = require('./commissions_mongo'); // use mongo-backed commissions
const DATA_DIR = path.join(__dirname, 'data');
const TASKS_FILE = path.join(DATA_DIR, 'affiliateTasks.json');

router.get('/api/tasks/list', (req, res) => {
  try {
    if (!fs.existsSync(TASKS_FILE)) return res.json({ success: true, data: [] });
    const content = JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
    res.json({ success: true, data: content });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/api/tasks/started', (req, res) => {
  try {
    const { taskId, partner, userAddress } = req.body;
    // Optionally log start event; for now, we just acknowledge
    res.json({ success: true, note: 'started logged' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// when a user completes a task (frontend should call this after verification)
router.post('/api/tasks/complete', async (req, res) => {
  try {
    const { taskId, partner, userAddress, rewardRaw, token } = req.body;
    // rewardRaw should be in smallest unit (e.g., USDC 6 decimals)
    // Create a task completion and corresponding commission event via commissions_mongo
    const task = { userAddress, taskType: partner + ':' + taskId, rewardRaw: rewardRaw || '0', token: token || 'USDC' };
    const out = await commissions.recordTaskCompletion(task);
    res.json({ success: true, out });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
