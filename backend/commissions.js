// commissions.js - track affiliate and task commissions and process payouts
const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');
require('dotenv').config();

const DATA_DIR = path.join(__dirname, 'data');
const COMMISSIONS_FILE = path.join(DATA_DIR, 'commissions.json');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');

function readJson(p) {
  if (!fs.existsSync(p)) return [];
  return JSON.parse(fs.readFileSync(p));
}
function writeJson(p, v) {
  fs.writeFileSync(p, JSON.stringify(v, null, 2));
}

// Record an affiliate event (external partner gives commission to HySmartEarn or referral commission to user)
// event = { partner: '1inch'|'compound'|'yearn'|'questn'|'chainlink'|'HySmartEarn', type: 'referral'|'task_reward', amount: '1000000' (raw integer), token: 'USDC', toUser: '0x..' (optional) }
function recordAffiliateEvent(event) {
  const all = readJson(COMMISSIONS_FILE);
  event.id = 'evt_' + Date.now() + '_' + Math.floor(Math.random()*10000);
  event.status = 'pending'; // pending -> paid -> failed
  event.createdAt = Math.floor(Date.now()/1000);
  all.push(event);
  writeJson(COMMISSIONS_FILE, all);
  return event;
}

// Create a task record when user completes a task (watch video, review product)
function recordTaskCompletion(task) {
  const allTasks = readJson(TASKS_FILE);
  task.id = 'task_' + Date.now() + '_' + Math.floor(Math.random()*10000);
  task.status = task.status || 'completed';
  task.createdAt = Math.floor(Date.now()/1000);
  allTasks.push(task);
  writeJson(TASKS_FILE, allTasks);
  // Register commission event: HySmartEarn receives the commission and schedules payout to user after fee
  const commissionEvent = {
    partner: 'HySmartEarn',
    type: 'task_reward',
    amount: task.rewardRaw,
    token: task.token,
    toUser: task.userAddress,
    taskId: task.id,
    status: 'pending',
    createdAt: Math.floor(Date.now()/1000)
  };
  const recorded = recordAffiliateEvent(commissionEvent);
  return { task, recorded };
}

// Process payouts: iterate pending commission events and pay users from HySmartEarn external wallet
async function processPayouts() {
  const providerUrl = process.env.RPC_PROVIDER_URL;
  const hyPriv = process.env.HYSMART_PRIVATE_KEY;
  const hyAddr = process.env.HYSMART_WALLET_ADDRESS;
  const platformFee = parseFloat(process.env.HYSMART_FEE_PERCENT || '10'); // percent

  if (!providerUrl) throw new Error('RPC_PROVIDER_URL required');
  if (!hyPriv) throw new Error('HYSMART_PRIVATE_KEY required');
  if (!hyAddr) throw new Error('HYSMART_WALLET_ADDRESS required');

  const provider = new ethers.providers.JsonRpcProvider(providerUrl);
  const wallet = new ethers.Wallet(hyPriv, provider);

  const events = readJson(COMMISSIONS_FILE);
  const payments = readJson(PAYMENTS_FILE);

  for (let ev of events) {
    if (ev.status !== 'pending') continue;
    try {
      const token = ev.token || 'ETH';
      let amountBN = ethers.BigNumber.from(ev.amount.toString());
      let paidAmountBN = amountBN;

      if (ev.type === 'task_reward' || ev.partner === 'HySmartEarn') {
        // Deduct platform fee
        const numerator = 100 - platformFee;
        paidAmountBN = amountBN.mul(Math.floor(numerator)).div(100);
      }

      if (!ev.toUser) throw new Error('No recipient for event ' + ev.id);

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

      const payRecord = {
        id: 'pay_' + Date.now() + '_' + Math.floor(Math.random()*10000),
        eventId: ev.id,
        to: ev.toUser,
        token: token,
        amountRaw: ev.amount.toString(),
        amountPaidRaw: paidAmountBN.toString(),
        txHash: tx ? tx.hash : null,
        createdAt: Math.floor(Date.now()/1000)
      };
      payments.push(payRecord);
      ev.status = 'paid';
      ev.paidAt = Math.floor(Date.now()/1000);
    } catch (err) {
      console.error('Error processing event', ev.id, err.message || err);
      ev.status = 'failed';
      ev.error = err.message || String(err);
    }
  }

  writeJson(COMMISSIONS_FILE, events);
  writeJson(PAYMENTS_FILE, payments);
  return { processed: payments.length };
}

module.exports = {
  recordAffiliateEvent,
  recordTaskCompletion,
  processPayouts,
  readJson: (p) => readJson(path.join(DATA_DIR, p || 'commissions.json'))
};
