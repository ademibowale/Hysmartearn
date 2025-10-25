const { expect } = require('chai');
const { ethers } = require('ethers');

describe('Commissions arithmetic', () => {
  it('should compute platform fee correctly', () => {
    // Example: amount 1000000 (1 USDC with 6 decimals), fee 10% -> user gets 900000
    const amount = ethers.BigNumber.from('1000000');
    const feePercent = 10;
    const numerator = 100 - feePercent;
    const paid = amount.mul(numerator).div(100);
    expect(paid.toString()).to.equal('900000');
  });

  it('should handle large amounts', () => {
    const amount = ethers.BigNumber.from('12345678901234567890');
    const feePercent = 7;
    const paid = amount.mul(100 - feePercent).div(100);
    // check it's less than original
    expect(paid.lt(amount)).to.be.true;
  });
});
