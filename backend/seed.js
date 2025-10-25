// seed.js - expanded seeding for many demo users, realistic trades, stakes, tasks, and AI insights
(async ()=>{
  try{
    const path = require('path');
    const fs = require('fs');
    const dbModule = require('./db');
    const models = require('./models');
    const firebaseAdmin = dbModule && dbModule.firebaseAdmin;
    if(models && models.mongoose){
      await models.mongoose.sync({ alter: true });
    }
    // Pools
    const pools = [
      { id: 'usdt', name: 'USDT Flex Pool', type: 'Flexible Savings', apy: '18%' },
      { id: 'btc', name: 'BTC Growth Pool', type: 'Growth', apy: '22%' },
      { id: 'eth', name: 'ETH Stake Pool', type: 'Staking', apy: '20%' }
    ];
    if(models && models.Pool){
      for(const p of pools) await models.Pool.upsert(p);
      console.log('Pools seeded');
    }
    // Create 25 demo users
    const users = [];
    for(let i=1;i<=25;i++){
      users.push({ uid: 'demo' + i, email: `demo${i}@hysmartearn.app`, displayName: `Demo User ${i}` });
    }
    if(models && models.User){
      for(const u of users) await models.User.upsert(u);
      console.log('Users seeded:', users.length);
    }
    // Tasks per user
    const baseTasks = [
      { title: 'Watch crypto insights video', type: 'video', reward: 10, progress: 0, total: 1, status: 'open' },
      { title: 'Complete AI trading quiz', type: 'quiz', reward: 15, progress: 0, total: 1, status: 'open' },
      { title: 'Invite a friend to HySmartEarn', type: 'referral', reward: 20, progress: 0, total: 1, status: 'open' },
      { title: 'Read daily market summary', type: 'read', reward: 5, progress: 0, total: 1, status: 'open' }
    ];
    if(models && models.Task){
      for(const u of users){
        const num = 2 + Math.floor(Math.random()*3);
        for(let k=0;k<num;k++){
          const t = Object.assign({}, baseTasks[Math.floor(Math.random()*baseTasks.length)]);
          t.userUid = u.uid;
          await models.Task.create(t).catch(()=>{});
        }
      }
      console.log('Tasks seeded for users');
    }
    // Generate trades (realistic variations) per user
    const pairs = ['BTC/USDT','ETH/USDT','BNB/USDT','SOL/USDT','XRP/USDT'];
    function randAmountForPair(pair){
      if(pair.startsWith('BTC')) return +(Math.random()*0.02).toFixed(6);
      if(pair.startsWith('ETH')) return +(Math.random()*0.6).toFixed(4);
      if(pair.startsWith('BNB')) return +(Math.random()*10).toFixed(3);
      if(pair.startsWith('SOL')) return +(Math.random()*50).toFixed(2);
      return +(Math.random()*1000).toFixed(2);
    }
    if(models && models.Trade){
      for(const u of users){
        const tradeCount = 2 + Math.floor(Math.random()*6);
        for(let i=0;i<tradeCount;i++){
          const pair = pairs[Math.floor(Math.random()*pairs.length)];
          const type = Math.random()>0.5 ? 'buy' : 'sell';
          const amount = randAmountForPair(pair);
          const roi = +(Math.random()*10 - 2).toFixed(2); // -2% to +8%
          await models.Trade.create({ userUid: u.uid, pair, type, amount, meta: JSON.stringify({ roi }) }).catch(()=>{});
        }
      }
      console.log('Trades seeded for users');
    }
    // Stakes: assign some balances per user
    if(models && models.Stake){
      for(const u of users){
        // random stakes in pools
        const stakeCount = 1 + Math.floor(Math.random()*3);
        for(let s=0;s<stakeCount;s++){
          const pool = pools[Math.floor(Math.random()*pools.length)];
          let amount = 0;
          if(pool.id==='usdt') amount = (500 + Math.floor(Math.random()*5000));
          if(pool.id==='eth') amount = +(Math.random()*2).toFixed(4);
          if(pool.id==='btc') amount = +(Math.random()*0.1).toFixed(5);
          await models.Stake.create({ userUid: u.uid, poolId: pool.id, amount }).catch(()=>{});
        }
      }
      console.log('Stakes seeded');
    }
    // Generate per-user analytics cache (simple sums) and write to local cache
    try{
      const insightsModule = require('./ai_insights');
      await insightsModule.generateInsights(models);
      console.log('AI insights generated');
      if(firebaseAdmin){
        const db = firebaseAdmin.firestore();
        for(const u of users){
          await db.collection('users').doc(u.uid).set(u).catch(()=>{});
        }
        await db.collection('ai_insights').doc('seed').set({ updated: new Date().toISOString(), insights: insightsModule.loadInsights().insights || [] }).catch(()=>{});
        console.log('Firebase seeded (if available)');
      }
    }catch(e){ console.warn('AI insights generation skipped', e.message); }
    // local write of insights cache
    try{
      const dataDir = path.join(__dirname,'data'); if(!fs.existsSync(dataDir)) fs.mkdirSync(dataDir,{recursive:true});
      const ins = require('./ai_insights').loadInsights();
      fs.writeFileSync(path.join(dataDir,'insights.json'), JSON.stringify(ins, null, 2));
    }catch(e){}
    console.log('Expanded seeding complete');
    process.exit(0);
  }catch(e){
    console.error('Seed failed', e);
    process.exit(1);
  }
})();