// chainlink_route.js - returns normalized USD price and uses chainlinkLimiter
const express = require('express');
const router = express.Router();
const { getLatestPriceFromChainlink } = require('./onchain');
const { chainlinkLimiter } = require('./rate_limiters');
const { getFeedDecimals, FEED_MAPPINGS } = require('./utils/price_utils');

router.get('/api/chainlink/price', chainlinkLimiter, async (req, res) => {
  try {
    const rawPrice = await getLatestPriceFromChainlink();
    // Determine feed symbol and decimals (allow override via env or query)
    const symbol = req.query.symbol || process.env.CHAINLINK_FEED_SYMBOL || 'ETH/USD';
    const decimals = req.query.decimals ? parseInt(req.query.decimals) : getFeedDecimals(symbol);
    // Normalize raw price based on decimals
    const normalized = (function(raw, dec) {
      const str = raw.toString();
      const negative = str.startsWith('-');
      const numStr = negative ? str.slice(1) : str;
      const padded = numStr.padStart(dec+1, '0');
      const intPart = padded.slice(0, -dec);
      let fracPart = padded.slice(-dec);
      fracPart = fracPart.replace(/0+$/, '');
      const valueStr = (negative ? '-' : '') + intPart + (fracPart ? '.' + fracPart : '');
      return parseFloat(valueStr);
    })(rawPrice, decimals);

    const response = {
      success: true,
      symbol,
      price: normalized,
      raw: rawPrice.toString(),
      decimals,
      timestamp: Math.floor(Date.now() / 1000)
    };
    res.json(response);
  } catch (err) {
    console.error('Error fetching Chainlink price:', err);
    res.status(500).json({ success: false, error: err.message || 'Failed to fetch price' });
  }
});

module.exports = router;
