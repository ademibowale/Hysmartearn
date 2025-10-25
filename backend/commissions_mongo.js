// commissions_mongo.js - mongoose-backed commissions logic
const { connect } = require('./db/mongo');
const Commission = require('./models/Commission');
const Payment = require('./models/Payment');
const Task = require('./models/Task');
const { ethers } = require('ethers');
require('dotenv').config();

async function init() {
  await connect();
}

// record affiliate event
async function recordAffiliateEvent(event) {
  const doc = new Commission({
    partner: event.partner,
    type: event.type,
    amount: event.amount.toString(),
    token: event.token || 'ETH',
    toUser: event.toUser,
    taskId: event.taskId,
    status: 'pending',
    createdAt: Math.floor(Date.now()/1000)
  });
  await doc.save();
  return doc.toObject();
}

async function recordTaskCompletion(task) {
  const t = new Task({
    userAddress: task.userAddress,
    taskType: task.taskType,
    rewardRaw: task.rewardRaw.toString(),
    token: task.token || 'ETH',
    status: task.status || 'completed',
    createdAt: Math.floor(Date.now()/1000)
  });
  await t.save();
  // create commission event for HySmartEarn
  const commissionEvent = {
    partner: 'HySmartEarn',
    type: 'task_reward',
    amount: task.rewardRaw.toString(),
    token: task.token || 'ETH',
    toUser: task.userAddress,
    taskId: t._id.toString()
  };
  const ev = await recordAffiliateEvent(commissionEvent);
  return { task: t.toObject(), event: ev };
}

async function processPayouts() {
  const providerUrl = process.env.RPC_PROVIDER_URL;
  const hyPriv = process.env.HYSMART_PRIVATE_KEY;
  const hyAddr = process.env.HYSMART_WALLET_ADDRESS;
  const platformFee = parseFloat(process.env.HYSMART_FEE_PERCENT || '10');

  if (!providerUrl) throw new Error('RPC_PROVIDER_URL required');
  if (!hyPriv) throw new Error('HYSMART_PRIVATE_KEY required');
  if (!hyAddr) throw new Error('HYSMART_WALLET_ADDRESS required');

  const provider = new ethers.providers.JsonRpcProvider(providerUrl);
  const wallet = new ethers.Wallet(hyPriv, provider);

  const pending = await Commission.find({ status: 'pending' }).lean();
  const payments = [];

  for (let ev of pending) {
    try {
      const token = ev.token || 'ETH';
      let amountBN = ethers.BigNumber.from(ev.amount.toString());
      let paidAmountBN = amountBN;
      if (ev.type === 'task_reward' || ev.partner === 'HySmartEarn') {
        const numerator = 100 - platformFee;
        paidAmountBN = amountBN.mul(Math.floor(numerator)).div(100);
      }
      if (!ev.toUser) throw new Error('No recipient for event ' + ev._id);
      let tx = null;
      if (token === 'ETH') {
        tx = await wallet.sendTransaction({ to: ev.toUser, value: paidAmountBN });
        await tx.wait();
      } else {
        const tokenEnv = 'TOKEN_' + token.toUpperCase() + '_ADDRESS';
        const tokenAddress = process.env[tokenEnv];
        if (!tokenAddress) throw new Error('Token address not set for ' + tokenEnv);
        const abi = [ 'function transfer(address to, uint256 amount) public returns (bool)' ];
        const t = new ethers.Contract(tokenAddress, abi, wallet);
        tx = await t.transfer(ev.toUser, paidAmountBN);
        await tx.wait();
      }
      const pay = new Payment({
        eventId: ev._id.toString(),
        to: ev.toUser,
        token: token,
        amountRaw: ev.amount.toString(),
        amountPaidRaw: paidAmountBN.toString(),
        txHash: tx ? tx.hash : null,
        createdAt: Math.floor(Date.now()/1000)
      });
      await pay.save();
      payments.push(pay.toObject());
      // update commission
      await Commission.updateOne({ _id: ev._id }, { $set: { status: 'paid', paidAt: Math.floor(Date.now()/1000) } });
    } catch (err) {
      console.error('Error processing payout for', ev._id, err.message || err);
      await Commission.updateOne({ _id: ev._id }, { $set: { status: 'failed', error: err.message || String(err) } });
    }
  }

  return { processed: payments.length };
}

module.exports = { init, recordAffiliateEvent, recordTaskCompletion, processPayouts };
