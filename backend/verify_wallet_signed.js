
const express = require('express');
const router = express.Router();
const ethers = require('ethers');
const { Earning } = require('./db'); // optional
const notify = require('./notifications');

// POST /api/verify/signed
// body: { address, signature, message }
// verifies signature and marks wallet as verified (store in DB or mapping)
router.post('/signed', async (req,res)=>{
  try{
    const { address, signature, message } = req.body;
    if(!address || !signature || !message) return res.status(400).json({ ok:false, message:'address,signature,message required' });
    // recover address
    let recovered;
    try{
      recovered = ethers.utils.verifyMessage(message, signature);
    }catch(e){ return res.status(400).json({ ok:false, error:'invalid signature' }); }
    if(recovered.toLowerCase() !== address.toLowerCase()) return res.status(400).json({ ok:false, error:'signature mismatch' });
    // store verification - simple file/db record (here we just log)
    console.log('Verified wallet', address);
    // Optionally create a small bonus earning record
    try{ await Earning.create({ userAddress: address, source: 'verified_bonus', amount: 0.001, metadata: { reason:'verified_wallet' } }); }catch(e){ console.warn('Earning create failed', e.message); }
    // notify admin
    try{ await notify.sendTelegram(`Wallet verified: ${address}`); }catch(e){}
    return res.json({ ok:true, address, verified:true });
  }catch(e){ return res.status(500).json({ ok:false, error: e.message }); }
});

module.exports = function(app){ app.use('/api/verify', router); };
