// server/utils/tokenUtils.js
const BigNumber = require('bignumber.js');

/**
 * Convert human amount to token base units using token decimals
 * @param {string|number} amount - human readable amount (e.g., "1.5")
 * @param {number} decimals - token decimals (e.g., 18)
 * @returns {string} - integer string in base units
 */
function toBaseUnits(amount, decimals) {
  const bn = new BigNumber(amount).multipliedBy(new BigNumber(10).pow(decimals));
  return bn.integerValue(BigNumber.ROUND_FLOOR).toFixed(0);
}

/**
 * Convert base units string to human readable using decimals
 */
function fromBaseUnits(baseAmount, decimals) {
  return new BigNumber(baseAmount).dividedBy(new BigNumber(10).pow(decimals)).toString(10);
}

module.exports = { toBaseUnits, fromBaseUnits };