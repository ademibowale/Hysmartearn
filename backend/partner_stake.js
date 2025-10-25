
const express = require('express');
const router = express.Router();
// This endpoint builds transaction calldata for partner staking contracts.
// In production, replace PARTNER_CONTRACT_ABI and address with real values and verify params.
const { ethers } = require('ethers');

// Example: generic ERC20 approve + stake function calldata builder
router.post('/build', async (req,res)=>{
  try{
    const { userAddress, tokenAddress, amount, partner } = req.body;
    if(!userAddress || !tokenAddress || !amount) return res.status(400).json({ ok:false, message:'userAddress,tokenAddress,amount required' });
    // Placeholder partner contract ABI for stake(amount)
    const PARTNER_ABI = ["function stake(uint256 amount) public" ];
    const PARTNER_ADDRESS = process.env.PARTNER_CONTRACT_ADDRESS || '0xPARTNER_CONTRACT_ADDRESS';
    const iface = new ethers.utils.Interface(PARTNER_ABI);
    const data = iface.encodeFunctionData('stake', [ amount.toString() ]);
    // For ERC20 approve, build approve calldata as well
    const ERC20_ABI = ["function approve(address spender, uint256 amount) public returns (bool)" ];
    const ercIface = new ethers.utils.Interface(ERC20_ABI);
    const approveData = ercIface.encodeFunctionData('approve', [ PARTNER_ADDRESS, amount.toString() ]);
    // Return both txs: approve (to tokenAddress) then stake (to partner contract)
    return res.json({ ok:true, txs: [ { to: tokenAddress, data: approveData }, { to: PARTNER_ADDRESS, data } ] });
  }catch(e){ return res.status(500).json({ ok:false, error: e.message }); }
});

module.exports = function(app){ app.use('/api/partner', router); };
