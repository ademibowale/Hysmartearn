/*
 mux_routes.js - Mux integration: create upload, create asset, map playback IDs, and webhook handling.
 Uses MUX_TOKEN_ID / MUX_TOKEN_SECRET for API calls.
*/
const express = require('express');
const router = express.Router();
const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();
const TaskSession = require('./models/TaskSession');
const Asset = require('./models/Asset');
const commissions = require('./commissions_mongo');

const MUX_TOKEN_ID = process.env.MUX_TOKEN_ID;
const MUX_TOKEN_SECRET = process.env.MUX_TOKEN_SECRET;
const MUX_WEBHOOK_SECRET = process.env.MUX_WEBHOOK_SECRET;

// Create upload and asset
router.post('/api/video/mux/create', async (req, res) => {
  try {
    const { taskId, partner, userAddress } = req.body;
    if (!taskId || !partner || !userAddress) return res.status(400).json({ success:false, error:'taskId, partner, userAddress required' });
    const sessionId = 'mux_' + Date.now() + '_' + Math.floor(Math.random()*10000);
    const TaskSessionModel = require('./models/TaskSession');
    const ts = new TaskSessionModel({ sessionId, taskId, partner, userAddress, secret:'', status:'started', progress:0 });
    await ts.save();

    if (!MUX_TOKEN_ID || !MUX_TOKEN_SECRET) {
      return res.json({ success:true, demo:true, sessionId, upload_url: null });
    }

    // Create an upload (Mux Uploads API creates an upload URL and an asset when upload finishes)
    const createBody = {
      new_asset_settings: {
        playback_policy: 'public'
      },
      metadata: { hse_task_session: sessionId }
    };

    const resp = await axios.post('https://api.mux.com/video/v1/uploads', createBody, {
      auth: { username: MUX_TOKEN_ID, password: MUX_TOKEN_SECRET },
      headers: { 'Content-Type': 'application/json' }
    });

    const uploadData = resp.data.data || resp.data;
    // Save an Asset stub to DB to be later filled by webhook
    const assetDoc = new Asset({
      muxAssetId: uploadData && uploadData.new_asset && uploadData.new_asset.id || null,
      playbackIds: [],
      sessionId,
      taskId,
      partner,
      userAddress,
      status: 'upload_created',
      metadata: uploadData
    });
    await assetDoc.save();

    // return upload URL (uploads endpoints can include an 'url' or upload locations)
    return res.json({ success:true, demo:false, sessionId, upload_url: uploadData && uploadData.url, asset: assetDoc });
  } catch (err) {
    console.error('mux create error', err && err.message || err);
    res.status(500).json({ success:false, error: err.message || String(err) });
  }
});

// Mux webhook: verify signature and map events to Asset/TaskSession
router.post('/webhook/mux', express.raw({ type: '*/*' }), async (req, res) => {
  try {
    const raw = req.body.toString('utf8');
    const signature = req.headers['mux-signature'] || req.headers['x-mux-signature'] || '';
    if (MUX_WEBHOOK_SECRET) {
      const hmac = crypto.createHmac('sha256', MUX_WEBHOOK_SECRET);
      hmac.update(raw, 'utf8');
      const digest = hmac.digest('hex');
      if (!crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature || ''))) {
        console.warn('mux webhook signature invalid');
        return res.status(401).send('invalid signature');
      }
    }
    const payload = JSON.parse(raw);
    const { type, data } = payload;
    // If asset ready, find corresponding Asset doc by id or metadata
    const assetId = (data && (data.id || (data.asset && data.asset.id))) || null;
    const metadataSession = (data && data.metadata && data.metadata.hse_task_session) || (data && data.asset && data.asset.metadata && data.asset.metadata.hse_task_session) || null;
    let asset = null;
    if (assetId) asset = await Asset.findOne({ muxAssetId: assetId });
    if (!asset && metadataSession) asset = await Asset.findOne({ sessionId: metadataSession });
    if (asset) {
      asset.status = type || 'updated';
      asset.proof = payload;
      // extract playback ids if present
      if (data && data.playback_ids) asset.playbackIds = data.playback_ids.map(p => p.id || p.playback_id || p);
      await asset.save();
      // If this event signals that asset is ready, mark TaskSession complete
      if (type && (type.includes('ready') || type.includes('asset.ready') || type.includes('video.asset.ready'))) {
        const ts = await TaskSession.findOne({ sessionId: asset.sessionId });
        if (ts) {
          ts.status = 'completed'; ts.completedAt = Math.floor(Date.now()/1000); ts.proof = payload;
          await ts.save();
          // record commission
          await commissions.recordTaskCompletion({ userAddress: ts.userAddress, taskType: ts.partner + ':' + ts.taskId, rewardRaw: '1000000', token: 'USDC' });
        }
      }
    }
    res.json({ success:true });
  } catch (err) {
    console.error('mux webhook error', err && err.message || err);
    res.status(500).json({ success:false, error: err.message || String(err) });
  }
});

module.exports = router;
