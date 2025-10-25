// get_price_from_chainlink.js
require('dotenv').config();
const { getLatestPriceFromChainlink } = require('./onchain');

(async () => {
  try {
    const price = await getLatestPriceFromChainlink();
    console.log('Chainlink price:', price);
  } catch (e) {
    console.error('Failed to get price:', e);
    process.exit(1);
  }
})();
