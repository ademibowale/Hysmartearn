/**
 * backend/routes/affiliate.js
 */
const express = require('express');
const router = express.Router();

const AffiliatePayout = require('../models/AffiliatePayout');
const Payout = require('../models/Payout');
const TaskCompletion = require('../models/TaskCompletion');

// Robustly import the User model
let User = null;
try {
  User = require('../models/User');
} catch (err) {
  try {
    User = require('../models').User;
  } catch (err2) {
    console.warn('⚠️ User model not found');
  }
}

/**
 * Basic webhook signature verification placeholder.
 * Replace with real logic later.
 */
function verifySignature(req) {
  return true;
}

/**
 * Affiliate webhook route
 * Handles incoming payouts and logs user/task/payout records
 */
router.post('/webhook', async (req, res) => {
  try {
    if (!verifySignature(req)) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const payload = req.body;

    // Record affiliate payout
    const rec = await AffiliatePayout.create({
      provider: payload.provider || 'unknown',
      providerTxId: payload.providerTxId || '',
      tokenAddress: payload.tokenAddress || payload.token || 'USDT',
      amount: Number(payload.amount || 0),
      rawData: payload,
      onchainTxHash: payload.txHash || null,
      receivedAt: new Date()
    });

    // Find the user
    let user = null;
    if (payload.userWallet && User && User.findOne) {
      user = await User.findOne({
        walletAddress: payload.userWallet.toLowerCase()
      });
    }

    if (user) {
      // Log task completion
      await TaskCompletion.create({
        taskId: null,
        userId: user._id,
        providerProof: payload,
        verified: true,
        verifiedAt: new Date(),
        rewardAmount: Number(payload.amount || 0),
        payoutScheduled: false
      });

      // Calculate fee and shares
      const platformFee = parseFloat(process.env.PLATFORM_FEE_PERCENT || '20');
      const gross = Number(payload.amount || 0);
      const userShare = (1 - platformFee / 100) * gross;
      const adminShare = gross - userShare;

      // Record payout
      await Payout.create({
        userId: user._id,
        userWallet: payload.userWallet,
        amount: gross,
        tokenAddress: payload.tokenAddress || payload.token || 'USDT',
        platformFeePercent: platformFee,
        adminShare,
        userShare,
        status: 'queued',
        idempotencyKey: `${payload.provider}_${payload.providerTxId}_${user._id}`,
        createdAt: new Date()
      });
    }

    return res.json({ ok: true, recId: rec._id });
  } catch (e) {
    console.error('❌ Affiliate webhook error:', e);
    return res.status(500).json({ error: e.message });
  }
});

/**
 * Get recently received affiliate payouts
 */
router.get('/received', async (req, res) => {
  try {
    const rows = await AffiliatePayout.find()
      .sort({ receivedAt: -1 })
      .limit(200);
    res.json({ ok: true, data: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/**
 * Get all queued payouts
 */
router.get('/payouts', async (req, res) => {
  try {
    const rows = await Payout.find()
      .sort({ createdAt: -1 })
      .limit(200);
    res.json({ ok: true, data: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;








// /* backend/routes/affiliate.js */
// const express = require('express');
// const router = express.Router();
// const AffiliatePayout = require('../models/AffiliatePayout');
// const Payout = require('../models/Payout');
// const TaskCompletion = require('../models/TaskCompletion');
// const User = (function(){ try { return require('../models').User; } catch(e){ try{ return require('../models/User'); }catch(e){ return null; } } })();

// function verifySignature(req){
//   return true;
// }

// router.post('/webhook', async (req,res) => {
//   try {
//     if (!verifySignature(req)) return res.status(401).json({ error: 'Invalid signature' });
//     const payload = req.body;
//     const rec = await AffiliatePayout.create({
//       provider: payload.provider || 'unknown',
//       providerTxId: payload.providerTxId,
//       tokenAddress: payload.tokenAddress || payload.token || 'USDT',
//       amount: Number(payload.amount || 0),
//       rawData: payload,
//       onchainTxHash: payload.txHash || null
//     });
//     let user = null;
//     if (payload.userWallet && User && User.findOne) {
//       user = await User.findOne({ walletAddress: payload.userWallet.toLowerCase() });
//     }
//     if (user) {
//       const tc = await TaskCompletion.create({
//         taskId: null,
//         userId: user._id,
//         providerProof: payload,
//         verified: true,
//         verifiedAt: new Date(),
//         rewardAmount: Number(payload.amount || 0),
//         payoutScheduled: false
//       });
//       const platformFee = parseFloat(process.env.PLATFORM_FEE_PERCENT || 20);
//       const userShare = (1 - platformFee/100) * Number(payload.amount || 0);
//       const adminShare = Number(payload.amount || 0) - userShare;
//       await Payout.create({
//         userId: user._id,
//         userWallet: payload.userWallet,
//         amount: Number(payload.amount || 0),
//         tokenAddress: payload.tokenAddress || payload.token || 'USDT',
//         platformFeePercent: platformFee,
//         adminShare, userShare,
//         status: 'queued',
//         idempotencyKey: `${payload.provider}_${payload.providerTxId}_${user._id}`
//       });
//     }
//     return res.json({ ok:true, recId: rec._id });
//   } catch(e){
//     console.error('affiliate webhook error', e);
//     return res.status(500).json({ error: e.message });
//   }
// });

// router.get('/received', async (req,res) => {
//   try{
//     const rows = await AffiliatePayout.find().sort({receivedAt:-1}).limit(200);
//     res.json({ ok:true, data: rows });
//   }catch(e){ res.status(500).json({ error: e.message }); }
// });

// router.get('/payouts', async (req,res) => {
//   try{
//     const rows = await Payout.find().sort({createdAt:-1}).limit(200);
//     res.json({ ok:true, data: rows });
//   }catch(e){ res.status(500).json({ error: e.message }); }
// });

// module.exports = router;
