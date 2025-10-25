// ai_insights.js - simple AI insights generator (simulated)
const fs = require('fs');
const path = require('path');

const OUTPUT = path.join(__dirname, 'data', 'insights.json');

async function generateInsights(models){
  try{
    // compute some simple analytics from models if available
    let totalStaked = 0;
    let totalTrades = 0;
    let totalVolume = 0;
    if(models){
      const stakes = await models./* Consider populating pool: */ Stake.find().catch(()=>[]);
      totalStaked = stakes.reduce((s,it)=>s + (it.amount||0), 0);
      const trades = await models.Trade.find().catch(()=>[]);
      totalTrades = trades.length;
      totalVolume = trades.reduce((s,it)=>s + (it.amount||0), 0);
    }
    // simple generated insights
    const insights = [
      { id: 'i1', type: 'info', text: `Your portfolio grew ${(Math.random()*5 + 1).toFixed(2)}% this week, driven by BTC performance.` },
      { id: 'i2', type: 'info', text: `USDT pool yields are stable around ${ (12 + Math.round(Math.random()*4)) }% APY.` },
      { id: 'i3', type: 'tip', text: `Based on your activity, ETH is your top-performing asset this month.` }
    ];
    // ensure data dir exists
    const dataDir = path.join(__dirname, 'data');
    if(!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive:true });
    fs.writeFileSync(OUTPUT, JSON.stringify({ updated: new Date().toISOString(), insights, totals: { totalStaked, totalTrades, totalVolume } }, null, 2));
    return { ok:true, insights };
  }catch(e){
    return { ok:false, error: e.message };
  }
}

function loadInsights(){
  try{
    if(fs.existsSync(OUTPUT)){
      return JSON.parse(fs.readFileSync(OUTPUT, 'utf8'));
    }
  }catch(e){}
  return { updated: null, insights: [] };
}

// schedule automatic generation every 24 hours if called with schedule=true
function startAutoRefresh(models, intervalMs = 24*60*60*1000){
  // generate immediately
  generateInsights(models).catch(()=>{});
  setInterval(()=>{ generateInsights(models).catch(()=>{}); }, intervalMs);
}

module.exports = { generateInsights, loadInsights, startAutoRefresh };
