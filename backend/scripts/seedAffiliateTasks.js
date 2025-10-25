/* backend/scripts/seedAffiliateTasks.js */
require('dotenv').config();
const mongoose = require('mongoose');
async function run(){
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hysmartearn';
  await mongoose.connect(uri,{useNewUrlParser:true,useUnifiedTopology:true});
  const tasksColl = mongoose.connection.collection('tasks');
  await tasksColl.deleteMany({});
  await tasksColl.insertMany([
    { title: 'Watch DeFi Explainer', description: 'Watch partner video and confirm', reward: 0.5, type:'watch', affiliateLink:'https://example.com/watch1', payoutToken:'USDT', active:true },
    { title: 'Review Product X', description: 'Write a short review and submit', reward: 2.0, type:'review', affiliateLink:'https://example.com/review1', payoutToken:'USDT', active:true },
    { title: 'Learn & Earn: DeFi Basics', description: 'Complete the tutorial', reward: 1.0, type:'learn', affiliateLink:'https://example.com/learn1', payoutToken:'USDT', active:true }
  ]);
  console.log('Seeded affiliate tasks');
  process.exit(0);
}
run();
