
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const nodemailer = require('nodemailer');
const templatesDir = path.join(__dirname, 'templates', 'emails');

function renderTemplate(name, vars){
  try{
    const tpl = fs.readFileSync(path.join(templatesDir, name), 'utf8');
    let out = tpl;
    for(const k in vars) out = out.replace(new RegExp('{{'+k+'}}','g'), vars[k]);
    return out;
  }catch(e){ console.warn('Template render error', e.message); return ''; }
}

// PRIMARY: Nodemailer (SMTP). FALLBACK: SendGrid / Mailgun via HTTP API if configured.
async function sendEmail(subject, text, to, htmlBody){
  to = to || process.env.ADMIN_EMAILS;
  // If SendGrid configured and preferred
  if(process.env.SENDGRID_API_KEY){
    try{
      await axios.post('https://api.sendgrid.com/v3/mail/send', {
        personalizations:[{ to: (Array.isArray(to)? to.map(t=>({email:t})): [{email:to}]) }],
        from: { email: process.env.EMAIL_FROM || process.env.EMAIL_USER },
        subject,
        content: [{ type:'text/plain', value: text || '' }, { type:'text/html', value: htmlBody || '' }]
      }, { headers: { Authorization: 'Bearer '+process.env.SENDGRID_API_KEY, 'Content-Type':'application/json' } });
      console.log('Sent via SendGrid');
      return;
    }catch(e){ console.warn('SendGrid send failed', e.message); }
  }
  // Mailgun
  if(process.env.MAILGUN_API_KEY && process.env.MAILGUN_DOMAIN){
    try{
      const mgUrl = `https://api.mailgun.net/v3/${process.env.MAILGUN_DOMAIN}/messages`;
      const form = new URLSearchParams();
      form.append('from', process.env.EMAIL_FROM || process.env.ADMIN_EMAILS || 'HySmartEarn <noreply@hysmartearn.com>');
      form.append('to', Array.isArray(to)? to.join(',') : to);
      form.append('subject', subject);
      form.append('text', text||'');
      if(htmlBody) form.append('html', htmlBody);
      await axios.post(mgUrl, form.toString(), { auth: { username: 'api', password: process.env.MAILGUN_API_KEY }, headers: { 'Content-Type':'application/x-www-form-urlencoded' } });
      console.log('Sent via Mailgun');
      return;
    }catch(e){ console.warn('Mailgun send failed', e.message); }
  }
  // Nodemailer SMTP fallback
  if(process.env.EMAIL_USER && process.env.EMAIL_PASS){
    try{
      const transporter = nodemailer.createTransport({ service: process.env.EMAIL_SERVICE || 'gmail', auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } });
      await transporter.sendMail({ from: process.env.EMAIL_FROM || process.env.EMAIL_USER, to, subject, text: text || '', html: htmlBody || '' });
      console.log('Sent via SMTP');
      return;
    }catch(e){ console.warn('Nodemailer send failed', e.message); }
  }
  console.warn('No email provider configured');
}

async function sendTelegram(text){
  try{
    const bot = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
    if(!bot || !chat) return console.warn('Telegram not configured');
    await axios.post(`https://api.telegram.org/bot${bot}/sendMessage`, { chat_id: chat, text });
    console.log('Telegram sent');
  }catch(e){ console.warn('Telegram failed', e.message); }
}

module.exports = { renderTemplate, sendEmail, sendTelegram };

async function sendUserWeeklyReport(userEmail, summaryHtml){ try{ await sendEmail('Your HySmartEarn Weekly Report', 'Weekly summary', userEmail, summaryHtml); console.log('User weekly report sent to', userEmail); }catch(e){ console.warn('user weekly send failed', e.message); } }
module.exports.sendUserWeeklyReport = sendUserWeeklyReport;
