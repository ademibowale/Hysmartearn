
const express = require('express');
const router = express.Router();
const axios = require('axios');

// POST /api/ai/recommend
// body: { userAddress, summary } - summary optional, server can fetch earnings
router.post('/recommend', async (req,res)=>{
  try{
    const { userAddress, summary } = req.body;
    const apiKey = process.env.OPENAI_API_KEY;
    const prompt = `You are a crypto earnings assistant. Given this user earnings summary: ${JSON.stringify(summary||{})}, provide 3 short actionable recommendations (max 40 words each) tailored to a retail crypto user. Output as JSON: { recommendations: [ ... ] }`;
    if(!apiKey){
      // fallback simple rules
      const recs = ['Diversify between savings and trading.','Consider partner pools for extra APY.','Use tasks to boost yields.'];
      return res.json({ ok:true, recommendations: recs, source: 'rules' });
    }
    const resp = await axios.post('https://api.openai.com/v1/chat/completions', { model: 'gpt-4o-mini', messages: [{ role:'system', content:'You are a helpful crypto earnings assistant.' }, { role:'user', content: prompt }], max_tokens: 200 }, { headers: { Authorization: 'Bearer '+apiKey } });
    const text = resp.data.choices && resp.data.choices[0] && resp.data.choices[0].message && resp.data.choices[0].message.content;
    // Try to parse JSON from text
    let parsed = null;
    try{ parsed = JSON.parse(text); }catch(e){ /* fallback: return raw text */ }
    return res.json({ ok:true, recommendations: parsed || text, source: 'openai' });
  }catch(e){ return res.status(500).json({ ok:false, error: e.message }); }
});

module.exports = function(app){ app.use('/api/ai', router); };
