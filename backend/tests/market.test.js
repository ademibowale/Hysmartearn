
const axios = require('axios');
const market = require('../market_alerts');
jest.mock('axios');

describe('market alerts', ()=>{
  test('fetchPrice returns price object', async ()=>{
    axios.get.mockResolvedValue({ data: { ethereum: { usd: 1500, usd_24h_change: -6 } } });
    const p = await market.fetchPrice('ethereum');
    expect(p).toHaveProperty('usd');
    expect(p.usd_24h_change).toBeLessThan(0);
  });
  test('analyzeAndNotify triggers alerts on dip', async ()=>{
    axios.get.mockResolvedValue({ data: { ethereum: { usd: 1500, usd_24h_change: -6 } } });
    // mock notify.sendEmail and sendTelegram to avoid external calls
    const notify = require('../notifications');
    notify.sendEmail = jest.fn().mockResolvedValue(true);
    notify.sendTelegram = jest.fn().mockResolvedValue(true);
    // Run analysis (should not throw)
    await expect(market.analyzeAndNotify()).resolves.not.toThrow();
    expect(notify.sendEmail).toHaveBeenCalled();
    expect(notify.sendTelegram).toHaveBeenCalled();
  }, 10000);
});
