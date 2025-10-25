// price_utils.js - normalization helpers and common feed mappings
const FEED_MAPPINGS = {
  // symbol: decimals
  'ETH/USD': 8,
  'BTC/USD': 8,
  'USDC/USD': 6,
  'DAI/USD': 8,
  'LINK/USD': 8,
  'USDT/USD': 6
};

function getFeedDecimals(symbol) {
  return FEED_MAPPINGS[symbol] || 8;
}

// rawPrice is string or BigNumber-like integer representation (no decimal point)
function normalizePrice(rawPrice, decimals) {
  const dec = typeof decimals === 'number' ? decimals : 8;
  const str = rawPrice.toString();
  const negative = str.startsWith('-');
  const numStr = negative ? str.slice(1) : str;
  const padded = numStr.padStart(dec+1, '0');
  const intPart = padded.slice(0, -dec);
  let fracPart = padded.slice(-dec);
  // remove trailing zeros in fractional part
  fracPart = fracPart.replace(/0+$/, '');
  const valueStr = (negative ? '-' : '') + intPart + (fracPart ? '.' + fracPart : '');
  return parseFloat(valueStr);
}

module.exports = {
  FEED_MAPPINGS,
  getFeedDecimals,
  normalizePrice
};
