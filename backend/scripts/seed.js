// backend/scripts/seed.js - seed sample tasks, users, and transactions for testing
require('dotenv').config();
const { connect } = require('../db/connection');
const mongoose = require('mongoose');
let User, Task, Transaction;
async function run(){
  try{
    await connect();
    try{ User = require('../models').User; } catch(e){ User = require('../models/User'); }
    try{ Task = require('../models').Task; } catch(e){ /* create simple Task model */ }
    try{ Transaction = require('../models').Transaction; } catch(e){ /* create simple Transaction model */ }
    // create sample tasks collection if model exists otherwise create simple collection
    const tasks = [
      { title: 'Swap $10 on 1inch', description: 'Perform a swap using 1inch', reward: 0.5, type:'swap', active:true },
      { title: 'Stake 0.1 ETH on Lido', description: 'Stake via Lido', reward: 2.0, type:'stake', active:true },
      { title: 'Refer a friend', description: 'Invite and get reward', reward: 1.0, type:'referral', active:true }
    ];
    if (Task && Task.create) {
      await Task.deleteMany({});
      await Task.create(tasks);
      console.log('Seeded tasks via Task model');
    } else {
      await mongoose.connection.collection('tasks').deleteMany({});
      await mongoose.connection.collection('tasks').insertMany(tasks);
      console.log('Seeded tasks via raw collection');
    }
    // create sample transactions
    const txs = [];
    for(let i=0;i<50;i++){
      txs.push({ type: 'swap', amount: Math.random()*100, createdAt: new Date(Date.now() - Math.floor(Math.random()*30)*24*60*60*1000) });
    }
    if (Transaction && Transaction.create) {
      await Transaction.deleteMany({});
      await Transaction.create(txs);
      console.log('Seeded transactions via Transaction model');
    } else {
      await mongoose.connection.collection('transactions').deleteMany({});
      await mongoose.connection.collection('transactions').insertMany(txs);
      console.log('Seeded transactions via raw collection');
    }
    console.log('Seeding complete');
    process.exit(0);
  }catch(e){ console.error('Seed error', e); process.exit(1); }
}
run();
