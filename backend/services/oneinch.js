// services/oneinch.js
// Placeholder 1inch integration using public API via axios.
// Replace endpoint and add API keys as needed. This file provides helper functions
// for token swap quotations / execution flows inside the app server.
const axios = require('axios');

const ONEINCH_API = process.env.ONEINCH_API || 'https://api.1inch.io/v5.0/1';

async function getQuote(fromTokenAddress, toTokenAddress, amount) {
  // Example: GET /quote?fromTokenAddress=...&toTokenAddress=...&amount=...
  const url = `${ONEINCH_API}/quote?fromTokenAddress=${fromTokenAddress}&toTokenAddress=${toTokenAddress}&amount=${amount}`;
  const res = await axios.get(url);
  return res.data;
}

module.exports = { getQuote };
