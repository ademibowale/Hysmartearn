
const express = require('express');
module.exports = function(app, adminAuth){
  const router = express.Router();
  const { MarketAlert, DeliveryLog } = require('./db');
  router.get('/market-alerts', adminAuth, async (req,res)=>{
    const alerts = await MarketAlert.find({ order:[['createdAt','DESC']], limit: 200 });
    res.json({ ok:true, alerts });
  });
  router.get('/delivery-logs', adminAuth, async (req,res)=>{
    const logs = await DeliveryLog.find({ order:[['createdAt','DESC']], limit: 200 });
    res.json({ ok:true, logs });
  });
  app.use('/api/admin', router);
};
