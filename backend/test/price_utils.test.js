const { expect } = require('chai');
const { normalizePrice, getFeedDecimals, FEED_MAPPINGS } = require('../utils/price_utils');

describe('Price utils normalization', () => {
  it('should normalize ETH/USD with 8 decimals', () => {
    const raw = '240123000000'; // 2401.23 with 8 decimals
    const decimals = getFeedDecimals('ETH/USD');
    const normalized = normalizePrice(raw, decimals);
    expect(normalized).to.equal(2401.23);
  });

  it('should normalize USDC/USD with 6 decimals', () => {
    const raw = '1234567'; // 1.234567 with 6 decimals
    const decimals = getFeedDecimals('USDC/USD');
    const normalized = normalizePrice(raw, decimals);
    expect(normalized).to.equal(1.234567);
  });

  it('should fallback to 8 decimals for unknown feed', () => {
    const raw = '100000000'; // 1.0 with 8 decimals
    const decimals = getFeedDecimals('UNKNOWN/USD');
    const normalized = normalizePrice(raw, decimals);
    expect(normalized).to.equal(1);
  });
});
