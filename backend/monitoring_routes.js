
const express = require('express');
module.exports = function(app, adminAuth){
  const router = express.Router();
  // In-memory store for demo: { userAddress: ['ethereum','bitcoin'] }
  const userTokens = {};
  router.post('/user-tokens', async (req,res)=>{
    const { userAddress, tokens } = req.body;
    if(!userAddress) return res.status(400).json({ ok:false, message:'userAddress required' });
    userTokens[userAddress] = tokens || [];
    return res.json({ ok:true, userAddress, tokens: userTokens[userAddress] });
  });
  router.get('/user-tokens', async (req,res)=>{
    const { userAddress } = req.query;
    return res.json({ ok:true, tokens: userTokens[userAddress] || [] });
  });
  app.use('/api/monitor', router);
};
