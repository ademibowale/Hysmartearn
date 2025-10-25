
const express = require('express');
module.exports = function(app, adminAuth){
  const router = express.Router();
  const { AffiliatePool, Stake, Earning } = require('./db');
  // List pools
  router.get('/pools', async (req,res)=>{
    const pools = await Affiliate/* Consider populating related stakes: */ Pool.find({ where: { active: true } });
    res.json({ ok:true, pools });
  });
  // Opt into pool (create stake record, front-end will do on-chain stake separately)
  router.post('/stake', async (req,res)=>{
    try{
      const { uid, userAddress, poolId, amount } = req.body;
      if(!userAddress || !poolId || !amount) return res.status(400).json({ ok:false, message:'userAddress,poolId,amount required' });
      const s = await Stake.create({ uid: uid||null, userAddress, poolId, amount, stakedAt: new Date() });
      // credit bonus earning record (immediate partner bonus credited by HySmartEarn policy)
      const pool = await AffiliatePool.findById(poolId);
      let bonus = 0;
      if(pool && pool.extraApyPercent){
        // simple immediate bonus: amount * extraApyPercent/100 * 0.01 (very small instant incentive)
        bonus = (parseFloat(amount)||0) * (parseFloat(pool.extraApyPercent)||0) / 100 * 0.01;
      }
      if(bonus>0){
        await Earning.create({ uid: uid||null, userAddress, source: 'bonus', amount: bonus, metadata: { poolId } });
      }
      res.json({ ok:true, stake: s, bonus });
    }catch(e){ res.status(500).json({ ok:false, error: e.message }); }
  });
  // Mark verified wallet (simple signed message flow should be implemented client-side)
  router.post('/verify-wallet', async (req,res)=>{
    try{
      const { userAddress, verified=true } = req.body;
      // For now just store verification flag in a simple store - in production, verify on-chain or via KYC
      // We'll use an in-memory map or DB table, but here respond OK
      res.json({ ok:true, userAddress, verified });
    }catch(e){ res.status(500).json({ ok:false, error: e.message }); }
  });
  // Get user earnings summary
  router.get('/earnings/summary', async (req,res)=>{
    try{
      const { userAddress } = req.query;
      if(!userAddress) return res.status(400).json({ ok:false, message:'userAddress required' });
      const rows = await Earning.find({ where: { userAddress } });
      const total = rows.reduce((s,r)=>s + (parseFloat(r.amount)||0),0);
      const bySource = {};
      rows.forEach(r=>{ bySource[r.source] = (bySource[r.source]||0) + (parseFloat(r.amount)||0); });
      res.json({ ok:true, total, bySource, rows });
    }catch(e){ res.status(500).json({ ok:false, error: e.message }); }
  });
  app.use('/api/affiliate', router);
};
