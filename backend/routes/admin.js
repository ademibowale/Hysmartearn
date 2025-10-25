/**
 * backend/routes/admin.js
 */
const express = require('express');
const router = express.Router();
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 60 }); // 1 minute cache
const adminAuth = require('../middleware/adminAuth');

// Try initializing Firebase Admin safely
let admin = null;
try {
  admin = require('firebase-admin');
  if (!admin.apps.length && process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log('✅ Firebase Admin initialized in admin.js');
  }
} catch (err) {
  console.warn('⚠️ Firebase Admin not initialized:', err.message);
}

const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Task = require('../models/Task');

// Default fallback values for projections
const FEE_RATE = parseFloat(process.env.PROJECTION_PLATFORM_FEE_RATE || 0.005); // 0.5%
const AVG_SWAP_VOLUME = parseFloat(process.env.PROJECTION_AVG_SWAP_VOLUME || 50);
const AVG_TASK_REVENUE = parseFloat(process.env.PROJECTION_AVG_TASK_REVENUE || 20);
const ADS_MONTHLY_BASE = parseFloat(process.env.PROJECTION_ADS_MONTHLY_BASE || 200);

// -------------------- Helper Function --------------------
function calcProjections({
  usersCount = 0,
  weeklyActiveTasks = 0,
  weeklySwaps = 0,
  monthlyAds = ADS_MONTHLY_BASE,
}) {
  const weeklyTaskRevenue = weeklyActiveTasks * AVG_TASK_REVENUE;
  const weeklyDeFiVolume = weeklySwaps * AVG_SWAP_VOLUME;
  const weeklyDefiFees = weeklyDeFiVolume * FEE_RATE;
  const weeklyAds = monthlyAds / 4;
  const weeklyTotal = weeklyTaskRevenue + weeklyDefiFees + weeklyAds;
  const monthlyTotal = weeklyTotal * 4;
  const dailyAvg = weeklyTotal / 7;

  return {
    dailyAvg: Number(dailyAvg.toFixed(2)),
    weeklyTotal: Number(weeklyTotal.toFixed(2)),
    monthlyTotal: Number(monthlyTotal.toFixed(2)),
    breakdown: {
      weeklyTaskRevenue: Number(weeklyTaskRevenue.toFixed(2)),
      weeklyDefiFees: Number(weeklyDefiFees.toFixed(2)),
      weeklyAds: Number(weeklyAds.toFixed(2)),
    },
  };
}

// -------------------- PROJECTIONS ENDPOINT --------------------
router.get('/projections', adminAuth, async (req, res) => {
  try {
    const cached = cache.get('projections');
    if (cached) return res.json({ ok: true, cached: true, ...cached });

    let usersCount = 0;
    let weeklyActiveTasks = 0;
    let weeklySwaps = 0;
    let monthlyAds = ADS_MONTHLY_BASE;

    try {
      if (User?.countDocuments) usersCount = await User.countDocuments();
      if (Task?.countDocuments)
        weeklyActiveTasks = await Task.countDocuments({ active: true });
      if (Transaction?.countDocuments) {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        weeklySwaps = await Transaction.countDocuments({
          type: 'swap',
          createdAt: { $gte: sevenDaysAgo },
        });
      }
    } catch (e) {
      console.warn('⚠️ Admin projections DB aggregation error:', e.message);
    }

    // Fallbacks
    if (!usersCount)
      usersCount = parseInt(process.env.PROJECTION_USERS_FALLBACK || '2000');
    if (!weeklyActiveTasks)
      weeklyActiveTasks = parseInt(process.env.PROJECTION_WEEKLY_TASKS_FALLBACK || '800');
    if (!weeklySwaps)
      weeklySwaps = parseInt(process.env.PROJECTION_WEEKLY_SWAPS_FALLBACK || '200');

    const proj = calcProjections({ usersCount, weeklyActiveTasks, weeklySwaps, monthlyAds });
    const result = { usersCount, weeklyActiveTasks, weeklySwaps, monthlyAds, projections: proj };

    cache.set('projections', result);
    return res.json({ ok: true, ...result });
  } catch (e) {
    console.error('❌ projections error:', e.message);
    return res.status(500).json({ error: e.message });
  }
});

// -------------------- ADMIN SESSION ENDPOINT --------------------
router.post('/session', async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: 'idToken required' });
    if (!admin?.auth) return res.status(500).json({ error: 'Firebase Admin not initialized' });

    const decoded = await admin.auth().verifyIdToken(idToken);
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    const isAdmin =
      decoded.admin === true ||
      adminEmails.includes((decoded.email || '').toLowerCase());

    if (!isAdmin) return res.status(403).json({ error: 'Admin privileges required' });

    res.cookie('admin_token', idToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.json({ ok: true });
  } catch (e) {
    console.error('❌ admin session error:', e.message);
    return res.status(401).json({ error: 'Invalid token' });
  }
});

// -------------------- HISTORY ENDPOINT --------------------
router.get('/history', adminAuth, async (req, res) => {
  try {
    let data = [];

    if (Transaction?.aggregate) {
      const now = new Date();
      const weeks = 8;

      for (let i = weeks - 1; i >= 0; i--) {
        const end = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
        const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);

        const swaps = await Transaction.countDocuments({
          type: 'swap',
          createdAt: { $gte: start, $lt: end },
        });

        const earnings = await Transaction.aggregate([
          { $match: { createdAt: { $gte: start, $lt: end } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);

        const total = earnings?.[0]?.total || 0;
        data.push({
          start: start.toISOString().slice(0, 10),
          end: end.toISOString().slice(0, 10),
          swaps,
          total,
        });
      }
    } else {
      // fallback: generate mock data
      for (let i = 7; i >= 0; i--) {
        data.push({
          start: 'sample',
          end: 'sample',
          swaps: Math.floor(Math.random() * 200),
          total: Math.floor(Math.random() * 1000),
        });
      }
    }

    return res.json({ ok: true, data });
  } catch (e) {
    console.error('❌ admin history error:', e.message);
    return res.status(500).json({ error: e.message });
  }
});

module.exports = router;











// const adminAuth = require('../middleware/adminAuth');
// // backend/routes/admin.js
// const express = require('express');
// const router = express.Router();
// const NodeCache = require('node-cache');
// const cache = new NodeCache({ stdTTL: 60 }); // 1 minute cache
// const mongoose = require('mongoose');

// // Models - best-effort import (depends on project structure)
// let User, Transaction, Task;
// try { ({ User } = require('../models')); } catch(e){ try { User = require('./../models/User'); } catch(_) { User = null; } }
// try { ({ Transaction } = require('../models')); } catch(e){ try { Transaction = require('./../models/Transaction'); } catch(_) { Transaction = null; } }
// try { ({ Task } = require('../models')); } catch(e){ try { Task = require('./../models/Task'); } catch(_) { Task = null; } }

// // Revenue parameters (can be overridden via env)
// const FEE_RATE = parseFloat(process.env.PROJECTION_PLATFORM_FEE_RATE) || 0.005; // 0.5%
// const AVG_SWAP_VOLUME = parseFloat(process.env.PROJECTION_AVG_SWAP_VOLUME) || 50; // $50 per swap
// const AVG_TASK_REVENUE = parseFloat(process.env.PROJECTION_AVG_TASK_REVENUE) || 20; // $20 sponsor per task
// const ADS_MONTHLY_BASE = parseFloat(process.env.PROJECTION_ADS_MONTHLY_BASE) || 200; // $200/month baseline

// function calcProjections({ usersCount=0, weeklyActiveTasks=0, weeklySwaps=0, monthlyAds=ADS_MONTHLY_BASE }) {
//   const weeklyTaskRevenue = weeklyActiveTasks * AVG_TASK_REVENUE;
//   const weeklyDeFiVolume = weeklySwaps * AVG_SWAP_VOLUME;
//   const weeklyDefiFees = weeklyDeFiVolume * FEE_RATE;
//   const weeklyAds = monthlyAds / 4;
//   const weeklyTotal = weeklyTaskRevenue + weeklyDefiFees + weeklyAds;
//   const monthlyTotal = weeklyTotal * 4;
//   const dailyAvg = weeklyTotal / 7;
//   return {
//     dailyAvg: Number(dailyAvg.toFixed(2)),
//     weeklyTotal: Number(weeklyTotal.toFixed(2)),
//     monthlyTotal: Number(monthlyTotal.toFixed(2)),
//     breakdown: {
//       weeklyTaskRevenue: Number(weeklyTaskRevenue.toFixed(2)),
//       weeklyDefiFees: Number(weeklyDefiFees.toFixed(2)),
//       weeklyAds: Number(weeklyAds.toFixed(2))
//     }
//   };
// }

// // GET /api/admin/projections
// // This endpoint aggregates counts from MongoDB (if available) and returns revenue projections.
// router.get('/projections', adminAuth, async (req, res) => {
//   try {
//     const cached = cache.get('projections');
//     if (cached) return res.json({ ok: true, cached: true, ...cached });

//     // Default metrics
//     let usersCount = 0;
//     let weeklyActiveTasks = 0;
//     let weeklySwaps = 0;
//     let monthlyAds = parseFloat(process.env.PROJECTION_ADS_MONTHLY_BASE) || 200;

//     // If we have models and DB available, run aggregations
//     try {
//       if (User && User.countDocuments) usersCount = await User.countDocuments();
//       if (Task && Task.countDocuments) weeklyActiveTasks = await Task.countDocuments({ active: true });
//       // Assuming Transaction model stores swap type with field type:'swap' and createdAt date
//       if (Transaction && Transaction.aggregate) {
//         // count swaps in last 7 days
//         const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
//         const swaps = await Transaction.countDocuments({ type: 'swap', createdAt: { $gte: sevenDaysAgo } });
//         weeklySwaps = swaps;
//       }
//     } catch (e) {
//       // ignore DB errors - fallback to estimation
//       console.error('Admin projections DB aggregation error', e.message);
//     }

//     // Fallback heuristics if DB not available
//     if (!usersCount) usersCount = parseInt(process.env.PROJECTION_USERS_FALLBACK) || 2000;
//     if (!weeklyActiveTasks) weeklyActiveTasks = parseInt(process.env.PROJECTION_WEEKLY_TASKS_FALLBACK) || 800;
//     if (!weeklySwaps) weeklySwaps = parseInt(process.env.PROJECTION_WEEKLY_SWAPS_FALLBACK) || 200;

//     const proj = calcProjections({ usersCount, weeklyActiveTasks, weeklySwaps, monthlyAds });

//     const result = { usersCount, weeklyActiveTasks, weeklySwaps, monthlyAds, projections: proj };
//     cache.set('projections', result);
//     return res.json({ ok: true, ...result });
//   } catch (e) {
//     console.error('projections error', e.message);
//     return res.status(500).json({ error: e.message });
//   }
// });



// // Admin session cookie endpoint
// // POST /api/admin/session  { idToken: "..." }
// router.post('/session', async (req,res)=>{
//   try{
//     const { idToken } = req.body;
//     if(!idToken) return res.status(400).json({ error: 'idToken required' });
//     if(!admin || !admin.auth) return res.status(500).json({ error: 'Firebase Admin not initialized' });
//     const decoded = await admin.auth().verifyIdToken(idToken);
//     // check admin access using existing logic
//     const emails = (process.env.ADMIN_EMAILS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
//     if (!(decoded.admin === true || emails.includes((decoded.email||'').toLowerCase()))){
//       return res.status(403).json({ error: 'Admin privileges required' });
//     }
//     // set HttpOnly secure cookie
//     res.cookie('admin_token', idToken, { httpOnly:true, secure: process.env.NODE_ENV==='production', sameSite:'Strict', maxAge: 7*24*60*60*1000 });
//     return res.json({ ok:true });
//   }catch(e){ console.error('admin session error', e.message); return res.status(401).json({ error: 'invalid token' }); }
// });

// module.exports = router;

// // GET /api/admin/history - returns simple historical weekly revenue data
// router.get('/history', adminAuth, async (req, res) => {
//   try {
//     // try to aggregate transactions by week
//     let data = [];
//     if (typeof Transaction !== 'undefined' && Transaction && Transaction.aggregate) {
//       // aggregate last 8 weeks
//       const now = new Date();
//       const weeks = 8;
//       for (let i=weeks-1;i>=0;i--) {
//         const end = new Date(now.getTime() - i*7*24*60*60*1000);
//         const start = new Date(end.getTime() - 7*24*60*60*1000);
//         const swaps = await Transaction.countDocuments({ type: 'swap', createdAt: { $gte: start, $lt: end } });
//         const earnings = await Transaction.aggregate([
//           { $match: { createdAt: { $gte: start, $lt: end } } },
//           { $group: { _id: null, total: { $sum: '$amount' } } }
//         ]);
//         const total = (earnings && earnings[0] && earnings[0].total) ? earnings[0].total : 0;
//         data.push({ start: start.toISOString().slice(0,10), end: end.toISOString().slice(0,10), swaps, total });
//       }
//     } else {
//       // fallback sample data
//       const now = new Date();
//       for (let i=7;i>=0;i--) {
//         data.push({ start: 'sample', end: 'sample', swaps: Math.floor(Math.random()*200), total: Math.floor(Math.random()*1000) });
//       }
//     }
//     return res.json({ ok:true, data });
//   } catch(e) {
//     console.error('admin history error', e.message);
//     return res.status(500).json({ error: e.message });
//   }
// });
