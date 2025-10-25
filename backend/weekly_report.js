/* MIGRATION_CHECKLIST: Automated migration performed. Please review the file for accurate Mongoose conversions. */

const { Earning, mongoose } = require('./db');
const notify = require('./notifications');
const { QueryTypes } = require('mongoose');
const axios = require('axios');

async function callOpenAIForUser(userAddr, summary){
  const apiKey = process.env.OPENAI_API_KEY;
  const prompt = `You are a helpful crypto-fintech assistant. Given the user's weekly earnings summary: ${JSON.stringify(summary)}; Provide 3 concise actionable recommendations tailored to a retail crypto user. Each recommendation should be 1-2 sentences, non-technical, and include reasoning and a suggested action. Respond in JSON format: { "recommendations": [ {"title":"...", "advice":"..."} ] }`;
  if(!apiKey) return null;
  try{
    const resp = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'system', content: 'You are a helpful crypto-fintech assistant.' }, { role: 'user', content: prompt }],
      max_tokens: 300
    }, { headers: { Authorization: 'Bearer '+apiKey } });
    const text = resp.data.choices && resp.data.choices[0] && resp.data.choices[0].message && resp.data.choices[0].message.content;
    try{ return JSON.parse(text); }catch(e){ return { raw: text }; }
  }catch(e){ console.warn('OpenAI call failed', e.message); return null; }
}

function recommendationsToHtml(recs){
  if(!recs) return '<p>No recommendations available.</p>';
  if(recs.raw) return `<pre>${recs.raw}</pre>`;
  const arr = recs.recommendations || recs;
  return '<ol>' + arr.map(r=>`<li><strong>${r.title||''}</strong><div>${r.advice||r}</div></li>`).join('') + '</ol>';
}

async function generateWeeklyReport(){
  try{
    const since = new Date(Date.now() - 7*24*60*60*1000);
    let totals = { total:0, savings:0, trading:0, tasks:0 };
    try{
      const rows = await mongoose.query("SELECT source, SUM(amount) as sum FROM Earnings WHERE createdAt >= :since GROUP BY source", { replacements:{ since }, type: QueryTypes.SELECT });
      rows.forEach(r=>{ const s=(r.source||'').toLowerCase(); const v=parseFloat(r.sum)||0; totals.total+=v; if(s.includes('saving')) totals.savings+=v; else if(s.includes('trade')) totals.trading+=v; else if(s.includes('task')) totals.tasks+=v; else totals.total+=v; });
    }catch(e){ console.warn('aggregate failed', e.message); }
    const adminHtml = notify.renderTemplate('weekly_report.html', { TOTAL_EARNINGS: totals.total.toFixed(6), SAVINGS_EARNINGS: totals.savings.toFixed(6), TRADING_EARNINGS: totals.trading.toFixed(6), TASKS_EARNINGS: totals.tasks.toFixed(6) });
    await notify.sendEmail('HySmartEarn Weekly Report', 'Weekly summary attached', process.env.ADMIN_EMAILS, adminHtml);
    // per-user reports with AI recommendations formatted as HTML
    try{
      const users = await mongoose.query("SELECT DISTINCT userAddress FROM Earnings WHERE createdAt >= :since", { replacements:{ since }, type: QueryTypes.SELECT });
      for(const u of users){
        const userAddr = u.userAddress;
        const rows = await mongoose.query("SELECT source, SUM(amount) as sum FROM Earnings WHERE createdAt >= :since AND userAddress = :ua GROUP BY source", { replacements:{ since, ua:userAddr }, type: QueryTypes.SELECT });
        const summary = { total:0, bySource: {} };
        rows.forEach(r=>{ const s=r.source; const v=parseFloat(r.sum)||0; summary.total+=v; summary.bySource[s]=v; });
        // call OpenAI for recommendations
        const recs = await callOpenAIForUser(userAddr, summary) || { recommendations: [ { title: 'Quick Tip', advice: 'Allocate across features for steady returns.' } ] };
        const recHtml = recommendationsToHtml(recs);
        const aiHtml = notify.renderTemplate('ai_recommendation.html', { RECOMMENDATIONS_HTML: recHtml });
        const summaryHtml = notify.renderTemplate('earnings_summary.html', { USER_EMAIL: userAddr, TOTAL: summary.total.toFixed(6), SAVINGS: (summary.bySource.savings||0).toFixed(6), TRADING: (summary.bySource.trading||0).toFixed(6), TASKS: (summary.bySource.tasks||0).toFixed(6) });
        // combine summary + AI recs into one email body
        const combined = summaryHtml + '<hr/>' + aiHtml;
        await notify.sendUserWeeklyReport(userAddr, combined);
        await notify.sendTelegram(`Weekly report & AI recommendations sent to ${userAddr}. Total: ${summary.total.toFixed(6)}`);
      }
    }catch(e){ console.warn('per-user reports failed', e.message); }
  }catch(e){ console.warn('Weekly report error', e.message); }
}

module.exports = { generateWeeklyReport };
