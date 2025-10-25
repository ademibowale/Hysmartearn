
const axios = require('axios');
const notify = require('./notifications');
const { MarketAlert, DeliveryLog } = require('./db');

async function fetchPrice(tokenId){
  try{
    const r = await axios.get(`https://api.coingecko.com/api/v3/simple/price`, { params: { ids: tokenId, vs_currencies: 'usd', include_24hr_change: 'true' } });
    return r.data[tokenId];
  }catch(e){ console.warn('CoinGecko fetch failed', e.message); return null; }
}

async function analyzeAndNotify(){
  try{
    // tokens to monitor - configurable via env (comma separated ids)
    const tokenEnv = process.env.MARKET_TOKENS || 'ethereum,bitcoin';
    const tokens = tokenEnv.split(',').map(s=>s.trim()).filter(Boolean).map(id=> ({ id, symbol: id.toUpperCase() }));
    for(const t of tokens){
      const priceObj = await fetchPrice(t.id);
      if(!priceObj) continue;
      const change24 = priceObj.usd_24h_change || 0;
      const price = priceObj.usd || 0;
      const buyDropThreshold = parseFloat(process.env.MARKET_BUY_DROP_PERCENT || '-5');
      const cautionRiseThreshold = parseFloat(process.env.MARKET_CAUTION_RISE_PERCENT || '5');
      let text = null;
      if(change24 <= buyDropThreshold){
        text = `${t.symbol} price ${price} USD, 24h change ${change24.toFixed(2)}%. Market dip detected — may be a favorable entry for staking or swapping.`;
      }else if(change24 >= cautionRiseThreshold){
        text = `${t.symbol} price ${price} USD, 24h change ${change24.toFixed(2)}%. Market trending up — exercise caution before buying.`;
      }
      if(text){
        // Save alert
        try{ await MarketAlert.create({ tokenId: t.id, symbol: t.symbol, price, change24, message: text }); }catch(e){ console.warn('MarketAlert save failed', e.message); }
        // send notifications and log delivery
        try{ await notify.sendTelegram(text); await DeliveryLog.create({ target: process.env.ADMIN_EMAILS || 'admin', channel: 'telegram', subject: `Market Alert ${t.symbol}`, success: true, details: text }); }catch(e){ await DeliveryLog.create({ target: process.env.ADMIN_EMAILS || 'admin', channel: 'telegram', subject: `Market Alert ${t.symbol}`, success: false, details: e.message }); }
        try{ await notify.sendEmail(`[HySmartEarn] Market Alert - ${t.symbol}`, text, process.env.ADMIN_EMAILS); await DeliveryLog.create({ target: process.env.ADMIN_EMAILS || 'admin', channel: 'email', subject:`Market Alert ${t.symbol}`, success:true, details:text }); }catch(e){ await DeliveryLog.create({ target: process.env.ADMIN_EMAILS || 'admin', channel: 'email', subject:`Market Alert ${t.symbol}`, success:false, details:e.message }); }
      }
    }
  }catch(e){ console.warn('analyzeAndNotify failed', e.message); }
}

module.exports = { analyzeAndNotify, fetchPrice };
