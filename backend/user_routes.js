const { body, validationResult } = require('express-validator');
const express = require('express');
const router = express.Router();
const path = require('path');
let models;
try{
  models = require('./models');
  // ensure tables exist
  models.mongoose.sync();
}catch(e){
  console.warn('Sequelize models not available or failed to load:', e.message);
}

// optional Firebase auth middleware if present
let verifyToken = null;
try{
  const fb = require('./firebase_middleware');
  if(typeof fb.verifyFirebaseToken === 'function') verifyToken = fb.verifyFirebaseToken;
} catch(e){ /* no firebase middleware */ }

// helper to get uid from auth (if present)
function getUidFromReq(req){
  if(req.user && req.user.uid) return req.user.uid;
  if(req.headers && req.headers['x-user-uid']) return req.headers['x-user-uid'];
  return null;
}

// Dashboard (reads from DB if models available)
router.get('/dashboard', async (req, res) => {
  try{
    if(models && models.Pool){
      const pools = await models./* Consider populating related stakes: */ Pool.find();
      const stakes = await models./* Consider populating pool: */ Stake.find({ where: { userUid: getUidFromReq(req) || undefined } });
      // simple aggregate
      const totalSavings = stakes.reduce((s, st)=> s + (st.amount||0), 0);
      const weeklyEarnings = totalSavings * 0.03; // placeholder 3% weekly for sample
      return res.json({ ok:true, data:{
        totalSavings, weeklyEarnings,
        pools: pools.map(p=>({ id:p.id, name:p.name, type:p.type, apy:p.apy, action: 'Stake Now' })),
        insights: [{type:'info', text:'ETH staking APY has increased to 15%...'}],
        weeklyActivities: stakes.map(s=>({ id:s.id, text:`Staked ${s.amount} ${s.poolId}`, date: s.createdAt.toDateString() }))
      }});
    }
  }catch(e){
    console.warn('dashboard db read error', e.message);
  }
  // fallback sample data
  res.json({ ok: true, data: {
    totalSavings: 3250.00,
    weeklyEarnings: 145.30,
    pools: [
      { id: 'usdt', name: 'USDT', type: 'Fixed Savings', apy: '12%', action: 'Stake Now' },
      { id: 'eth', name: 'ETH', type: 'Partner Pool (Lido)', apy: '15%', action: 'Join Pool' },
      { id: 'btc', name: 'BTC', type: 'Flexible', apy: '6%', action: 'Stake Now' }
    ],
    insights: [
      { type: 'info', text: 'ETH staking APY has increased to 15%. Moving funds from USDT to ETH could boost your yield by +3%.'},
      { type: 'warning', text: 'Your BTC pool is underperforming. Consider switching to the Lido pool for stable returns.'}
    ],
    weeklyActivities: [
      { id:1, text: 'Staked 500 USDT — 12% APY', date: 'Jan 4, 2025' },
      { id:2, text: 'Claimed Rewards — 25.3 USDT', date: 'Jan 11, 2025' },
      { id:3, text: 'Withdraw 200 USDT — Jan 20', date: 'Jan 20, 2025' }
    ]
  }});
});

// Create stake (protected if verifyToken is present)
router.post('/stake', verifyToken ? verifyToken : (req,res,next)=>next(), async (req,res)=>{
  try{
    const { poolId, amount } = req.body;
    const uid = getUidFromReq(req) || (req.user && req.user.uid) || 'demo';
    if(models && models.Stake){
      const stake = await models.Stake.create({ userUid: uid, poolId: poolId, amount: amount });
      return res.json({ ok:true, stake });
    }
    return res.json({ ok:true, stake: { id: Date.now(), userUid: uid, poolId, amount } });
  }catch(e){ console.error(e); res.status(500).json({ ok:false, error: e.message }); }
});

// Join pool (generic action)
router.post('/join', verifyToken ? verifyToken : (req,res,next)=>next(), async (req,res)=>{
  try{
    const { poolId } = req.body;
    const uid = getUidFromReq(req) || 'demo';
    // for partner pools we might create a stake record with zero amount to mark joining
    if(models && models.Stake){
      const stake = await models.Stake.create({ userUid: uid, poolId, amount: 0 });
      return res.json({ ok:true, joined: true, stake });
    }
    return res.json({ ok:true, joined: true });
  }catch(e){ res.status(500).json({ ok:false, error: e.message }); }
});

// Submit trade
router.post('/trade', verifyToken ? verifyToken : (req,res,next)=>next(), async (req,res)=>{
  try{
    const { pair, type, amount } = req.body;
    const uid = getUidFromReq(req) || 'demo';
    if(models && models.Trade){
      const trade = await models.Trade.create({ userUid: uid, pair, type, amount });
      return res.json({ ok:true, trade });
    }
    return res.json({ ok:true, trade: { id: Date.now(), userUid: uid, pair, type, amount } });
  }catch(e){ res.status(500).json({ ok:false, error: e.message }); }
});

// tasks and trades endpoints (DB-backed if present)
router.get('/tasks', async (req,res)=>{
  if(models){ return res.json({ ok:true, tasks: [
    { id:1, title: 'Verify KYC batch #42', status:'open', due:'2025-10-12' }
  ] }); }
  res.json({ ok:true, tasks: [] });
});

router.get('/trades', async (req,res)=>{
  try{
    if(models && models.Trade){
      const trades = await models.Trade.find({ where: { userUid: getUidFromReq(req) || undefined } });
      return res.json({ ok:true, trades });
    }
  }catch(e){ console.warn(e.message); }
  res.json({ ok:true, trades: [] });
});

module.exports = router;
