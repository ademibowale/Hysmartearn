
/**
 * 1inch swap endpoints (backend)
 * - GET /api/swap/quote?fromToken=...&toToken=...&amount=...
 * - POST /api/swap/build  { fromToken, toToken, amount, fromAddress, slippage }
 *
 * Requires ONEINCH_API_KEY (optional). For public endpoints, 1inch provides quotes without keys in many regions.
 */

const express = require('express');
const axios = require('axios');
const router = express.Router();

const ONEINCH_API = process.env.ONEINCH_API || 'https://api.1inch.io/v5.0';
const CHAIN_ID = process.env.CHAIN_ID || '11155111'; // default Sepolia chain id used in project env

router.get('/quote', async (req, res) => {
  try{
    const { fromToken, toToken, amount } = req.query;
    if(!fromToken || !toToken || !amount) return res.status(400).json({ ok:false, message:'fromToken,toToken,amount required' });
    const url = `${ONEINCH_API}/${CHAIN_ID}/quote?fromTokenAddress=${fromToken}&toTokenAddress=${toToken}&amount=${amount}`;
    const r = await axios.get(url, { headers: { 'Accept':'application/json', 'Authorization': process.env.ONEINCH_API_KEY||'' } });
    return res.json({ ok:true, quote: r.data });
  }catch(e){ return res.status(500).json({ ok:false, error: e.message }); }
});

router.post('/build', async (req, res) => {
  try{
    const { fromToken, toToken, amount, fromAddress, slippage } = req.body;
    if(!fromToken||!toToken||!amount||!fromAddress) return res.status(400).json({ ok:false, message:'missing args' });
    // 1inch swap build endpoint
    const url = `${ONEINCH_API}/${CHAIN_ID}/swap`;
    const params = { fromTokenAddress: fromToken, toTokenAddress: toToken, amount, fromAddress, slippage: slippage || 1 };
    const r = await axios.get(url, { params, headers: { 'Accept':'application/json', 'Authorization': process.env.ONEINCH_API_KEY||'' } });
    return res.json({ ok:true, swap: r.data });
  }catch(e){ return res.status(500).json({ ok:false, error: e.message }); }
});

module.exports = router;
