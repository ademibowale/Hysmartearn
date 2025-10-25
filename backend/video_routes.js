const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const TaskSession = require('./models/TaskSession');
const commissions = require('./commissions_mongo');
require('dotenv').config();

// Create a server-signed JWT for a video session. Client uses this JWT to report progress to server.
// POST /api/video/session  { taskId, partner, userAddress, ttlSeconds (optional) }
router.post('/api/video/session', async (req, res) => {
  try {
    const { taskId, partner, userAddress, ttlSeconds } = req.body;
    if (!taskId || !partner || !userAddress) return res.status(400).json({ success:false, error:'taskId, partner, userAddress required' });
    const sessionId = 'vid_' + Date.now() + '_' + Math.floor(Math.random()*10000);
    const payload = { sessionId, taskId, partner, userAddress };
    const ttl = Number(ttlSeconds) || 60*30; // default 30 minutes
    const token = jwt.sign(payload, process.env.VIDEO_JWT_SECRET || 'video_jwt_secret', { expiresIn: ttl });
    // create TaskSession record as started
    const secret = ''; // not used for server JWT flow
    const ts = new (require('./models/TaskSession'))({ sessionId, taskId, partner, userAddress, secret, status:'started', progress:0 });
    await ts.save();
    res.json({ success:true, sessionId, token, expiresIn: ttl });
  } catch (err) {
    console.error('video session error', err);
    res.status(500).json({ success:false, error: err.message });
  }
});

// Report video progress to server using Bearer JWT issued above.
// POST /api/video/report  { sessionId, progress }  Authorization: Bearer <token>
router.post('/api/video/report', async (req, res) => {
  try {
    const auth = req.headers['authorization'] || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ success:false, error:'Missing token' });
    let payload;
    try {
      payload = jwt.verify(token, process.env.VIDEO_JWT_SECRET || 'video_jwt_secret');
    } catch (e) {
      return res.status(401).json({ success:false, error:'Invalid or expired token' });
    }
    const { sessionId } = payload;
    const { progress } = req.body;
    if (!sessionId) return res.status(400).json({ success:false, error:'Invalid session token' });
    const TaskSession = require('./models/TaskSession');
    const ts = await TaskSession.findOne({ sessionId });
    if (!ts) return res.status(404).json({ success:false, error:'session not found' });
    ts.progress = Math.max(ts.progress, Number(progress || 0));
    ts.status = 'progress';
    if (ts.progress >= 90) {
      ts.status = 'completed';
      ts.completedAt = Math.floor(Date.now()/1000);
      // record commission payout
      await commissions.recordTaskCompletion({ userAddress: ts.userAddress, taskType: ts.partner + ':' + ts.taskId, rewardRaw: '1000000', token: 'USDC' });
    }
    await ts.save();
    res.json({ success:true, status: ts.status, progress: ts.progress });
  } catch (err) {
    console.error('video report error', err);
    res.status(500).json({ success:false, error: err.message });
  }
});

// Optional: Mux integration placeholder - create upload/playback and webhook handling
// Note: set MUX_TOKEN_ID and MUX_TOKEN_SECRET in env for real integration.
// POST /api/video/mux/create -> returns placeholder
router.post('/api/video/mux/create', async (req, res) => {
  res.json({ success:true, note:'Mux integration placeholder - set MUX_TOKEN_ID and MUX_TOKEN_SECRET and implement API calls.' });
});

module.exports = router;
