/* backend/scripts/payoutWorker.js */
require('dotenv').config();
const mongoose = require('mongoose');
const Payout = require('../models/Payout');
const AffiliatePayout = require('../models/AffiliatePayout');
const User = (function(){ try { return require('../models').User; } catch(e){ try{ return require('../models/User'); }catch(e){ return null; } } })();
const { ethers } = require('ethers');

async function connectDb(){
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hysmartearn';
  await mongoose.connect(uri, { useNewUrlParser:true, useUnifiedTopology:true });
  console.log('Connected to MongoDB');
}

function getProvider(){
  const rpc = process.env.RPC_URL || 'https://rpc.ankr.com/eth';
  return new ethers.providers.JsonRpcProvider(rpc);
}

async function processPayout(payout){
  const provider = getProvider();
  const wallet = new ethers.Wallet(process.env.ADMIN_PRIVATE_KEY || '0x' + '1'.repeat(64), provider);
  try{
    console.log('Processing payout', payout._id, 'to', payout.userWallet, 'amount', payout.userShare);
    payout.status = 'processing'; await payout.save();
    const erc20Abi = [ 'function transfer(address to, uint amount) returns (bool)', 'function balanceOf(address) view returns (uint)' ];
    const token = new ethers.Contract(payout.tokenAddress, erc20Abi, wallet);
    const decimals = 18;
    const amountUnits = ethers.parseUnits(String(payout.userShare), decimals);
    const adminBal = await token.balanceOf(wallet.address);
    if (adminBal.lt(amountUnits)) {
      payout.status = 'failed'; payout.attemptCount +=1; await payout.save();
      throw new Error('Insufficient admin token balance');
    }
    const tx = await token.transfer(payout.userWallet, amountUnits);
    payout.txHash = tx.hash; payout.attemptCount +=1; await payout.save();
    const receipt = await tx.wait(2);
    if (receipt && receipt.status === 1) {
      payout.status = 'confirmed'; payout.updatedAt = new Date(); await payout.save();
      console.log('Payout confirmed', payout._id, tx.hash);
    } else {
      payout.status = 'failed'; await payout.save();
      console.error('Payout tx failed', payout._id);
    }
  }catch(e){
    console.error('processPayout error', e.message);
  }
}

async function run(){
  await connectDb();
  const pending = await Payout.find({ status: 'queued' }).limit(10);
  for(const p of pending){
    await processPayout(p);
  }
  process.exit(0);
}

run();
