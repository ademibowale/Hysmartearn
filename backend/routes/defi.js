// backend/routes/defiRoutes.js
import express from 'express';
import axios from 'axios';

const router = express.Router();

// ====== Base URLs ======
const ONEINCH_BASE = process.env.ONEINCH_API || 'https://api.1inch.io/v5.0';
const COMPOUND_BASE = process.env.COMPOUND_API || 'https://api.compound.finance/api/v2';
const YEARN_BASE = process.env.YEARN_API || 'https://api.yearn.finance/v1';

// ====== Axios instance ======
const api = axios.create({
  timeout: 10000, // 10s timeout
  headers: { Accept: 'application/json' },
});

// ====== Async handler utility ======
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// ==================== 1INCH ENDPOINTS ====================

// ✅ Get 1inch tokens list
router.get('/1inch/tokens', asyncHandler(async (req, res) => {
  const chainId = req.query.chainId || '1'; // default Ethereum mainnet
  const url = `${ONEINCH_BASE}/${chainId}/tokens`;
  const r = await api.get(url);
  res.json(r.data);
}));

// ✅ Get 1inch quote
router.get('/1inch/quote', asyncHandler(async (req, res) => {
  const { fromTokenAddress, toTokenAddress, amount, chainId = '1' } = req.query;

  if (!fromTokenAddress || !toTokenAddress || !amount) {
    return res.status(400).json({
      error: 'Missing required parameters: fromTokenAddress, toTokenAddress, amount',
    });
  }

  const url = `${ONEINCH_BASE}/${chainId}/quote`;
  const r = await api.get(url, { params: { fromTokenAddress, toTokenAddress, amount } });
  res.json(r.data);
}));

// ✅ Build 1inch swap transaction data
router.get('/1inch/swap-data', asyncHandler(async (req, res) => {
  const {
    fromTokenAddress,
    toTokenAddress,
    amount,
    fromAddress,
    slippage = 1,
    chainId = '1',
  } = req.query;

  if (!fromTokenAddress || !toTokenAddress || !amount || !fromAddress) {
    return res.status(400).json({
      error: 'Missing required parameters: fromTokenAddress, toTokenAddress, amount, fromAddress',
    });
  }

  const url = `${ONEINCH_BASE}/${chainId}/swap`;
  const r = await api.get(url, {
    params: { fromTokenAddress, toTokenAddress, amount, fromAddress, slippage },
  });
  res.json(r.data);
}));

// ==================== COMPOUND ENDPOINTS ====================

// ✅ Compound markets
router.get('/compound/markets', asyncHandler(async (_req, res) => {
  const r = await api.get(`${COMPOUND_BASE}/ctoken`);
  res.json(r.data);
}));

// ✅ Compound account info
router.get('/compound/account', asyncHandler(async (req, res) => {
  const { address } = req.query;
  if (!address) return res.status(400).json({ error: 'address is required' });

  const r = await api.get(`${COMPOUND_BASE}/account`, {
    params: { 'addresses[]': address },
  });
  res.json(r.data);
}));

// ==================== YEARN ENDPOINTS ====================

// ✅ Yearn vaults list
router.get('/yearn/vaults', asyncHandler(async (_req, res) => {
  const r = await api.get(`${YEARN_BASE}/vaults/all`);
  res.json(r.data);
}));

// ✅ Yearn APY data
router.get('/yearn/apy', asyncHandler(async (_req, res) => {
  const r = await api.get(`${YEARN_BASE}/vaults/apy`);
  res.json(r.data);
}));

// ==================== GLOBAL ERROR HANDLER ====================
router.use((err, req, res, _next) => {
  console.error(`[ERROR] ${req.originalUrl}:`, err.message);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// Export the router (ES module syntax)
export default router;



// const express = require('express');
// const axios = require('axios');
// const router = express.Router();

// const ONEINCH_BASE = process.env.ONEINCH_API || 'https://api.1inch.io/v5.0/1';
// const COMPOUND_BASE = process.env.COMPOUND_API || 'https://api.compound.finance/api/v2';
// const YEARN_BASE = process.env.YEARN_API || 'https://api.yearn.finance/v1';

// // 1inch: tokens list
// router.get('/1inch/tokens', async (req, res) => {
//   try {
//     const r = await axios.get(`${ONEINCH_BASE}/tokens`);
//     return res.json(r.data);
//   } catch (e) {
//     console.error('1inch tokens error', e.message);
//     return res.status(500).json({ error: e.message });
//   }
// });

// // 1inch: quote
// router.get('/1inch/quote', async (req, res) => {
//   try {
//     const { fromTokenAddress, toTokenAddress, amount } = req.query;
//     if(!fromTokenAddress || !toTokenAddress || !amount) return res.status(400).json({ error: 'fromTokenAddress,toTokenAddress and amount required' });
//     const url = `${ONEINCH_BASE}/quote?fromTokenAddress=${fromTokenAddress}&toTokenAddress=${toTokenAddress}&amount=${amount}`;
//     const r = await axios.get(url);
//     return res.json(r.data);
//   } catch (e) {
//     console.error('1inch quote error', e.message);
//     return res.status(500).json({ error: e.message });
//   }
// });

// // 1inch: swap-data (build tx)
// router.get('/1inch/swap-data', async (req, res) => {
//   try {
//     const { fromTokenAddress, toTokenAddress, amount, fromAddress, slippage } = req.query;
//     if(!fromTokenAddress || !toTokenAddress || !amount || !fromAddress) return res.status(400).json({ error: 'fromTokenAddress,toTokenAddress,amount,fromAddress required' });
//     const sl = slippage || 1;
//     const url = `${ONEINCH_BASE}/swap?fromTokenAddress=${fromTokenAddress}&toTokenAddress=${toTokenAddress}&amount=${amount}&fromAddress=${fromAddress}&slippage=${sl}`;
//     const r = await axios.get(url);
//     return res.json(r.data);
//   } catch (e) {
//     console.error('1inch swap-data error', e.message, e.response && e.response.data);
//     return res.status(500).json({ error: e.message });
//   }
// });

// // Compound: markets (ctoken)
// router.get('/compound/markets', async (_req, res) => {
//   try {
//     const r = await axios.get(`${COMPOUND_BASE}/ctoken`);
//     return res.json(r.data);
//   } catch (e) {
//     console.error('compound markets error', e.message);
//     return res.status(500).json({ error: e.message });
//   }
// });

// // Compound: account info
// router.get('/compound/account', async (req, res) => {
//   try {
//     const { address } = req.query;
//     if(!address) return res.status(400).json({ error: 'address required' });
//     const r = await axios.get(`${COMPOUND_BASE}/account?addresses[]=${address}`);
//     return res.json(r.data);
//   } catch (e) {
//     console.error('compound account error', e.message);
//     return res.status(500).json({ error: e.message });
//   }
// });

// // Yearn: vaults
// router.get('/yearn/vaults', async (_req, res) => {
//   try {
//     const r = await axios.get(`${YEARN_BASE}/vaults/all`);
//     return res.json(r.data);
//   } catch (e) {
//     console.error('yearn vaults error', e.message);
//     return res.status(500).json({ error: e.message });
//   }
// });

// // Yearn: apy
// router.get('/yearn/apy', async (_req, res) => {
//   try {
//     const r = await axios.get(`${YEARN_BASE}/vaults/apy`);
//     return res.json(r.data);
//   } catch (e) {
//     console.error('yearn apy error', e.message);
//     return res.status(500).json({ error: e.message });
//   }
// });

// module.exports = router;
