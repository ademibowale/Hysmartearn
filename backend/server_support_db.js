const fb = require('./firebase_middleware');

const { Ticket, TicketReply } = require('./db');
const notify = require('./notifications');

module.exports = function(app, adminAuth){
  app.post('/api/support/ticket', async (req,res)=>{
    try{
      const { uid, email, subject, message } = req.body;
      if(!email || !message) return res.status(400).json({ ok:false, message:'email and message required' });
      const t = await Ticket.create({ uid: uid||null, email, subject, message });
      // notify admins
      try{ const html = notify.renderTemplate('new_ticket.html', { USER_EMAIL: t.email, SUBJECT: t.subject, MESSAGE: t.message }); await notify.sendEmail('New Support Ticket', `New ticket from ${t.email}: ${t.subject}\n\n${t.message}`, process.env.ADMIN_EMAILS, html); }catch(e){}
      try{ await notify.sendTelegram(`New ticket from ${t.email}: ${t.subject}`); }catch(e){}
      return res.json({ ok:true, ticket: t });
    }catch(e){ return res.status(500).json({ ok:false, error: e.message }); }
  });

  app.get('/api/support/tickets', adminAuth, async (req,res)=>{
    try{
      const tickets = await Ticket.find({ /* include removed - use Mongoose populate() instead */, order:[['createdAt','DESC']] });
      return res.json({ ok:true, tickets });
    }catch(e){ return res.status(500).json({ ok:false, error: e.message }); }
  });

  app.get('/api/support/mytickets', fb.verifyFirebaseToken, async (req,res)=>{
    try{
      // expects query ?email=<user email> or authenticated user
      const email = (req.user && req.user.email) || req.query.email;
      if(!email) return res.status(400).json({ ok:false, message:'email required' });
      const tickets = await Ticket.find({ where:{ email }, /* include removed - use Mongoose populate() instead */, order:[['createdAt','DESC']] });
      return res.json({ ok:true, tickets });
    }catch(e){ return res.status(500).json({ ok:false, error: e.message }); }
  });

  app.post('/api/support/reply', adminAuth, async (req,res)=>{
    try{
      const { ticketId, reply, admin, status } = req.body;
      if(!ticketId || !reply) return res.status(400).json({ ok:false, message:'ticketId and reply required' });
      const t = await Ticket.findById(ticketId);
      if(!t) return res.status(404).json({ ok:false, message:'ticket not found' });
      const r = await TicketReply.create({ ticketId, admin: admin||'admin', reply });
      if(status) { t.status = status; await t.save(); }
      // send email to ticket owner
      try{ const html = notify.renderTemplate('reply.html', { TICKET_ID: t.id, USER_EMAIL: t.email, REPLY_TEXT: r.reply, STATUS: t.status }); await notify.sendEmail(`[HySmartEarn] Support Reply - #${t.id}`, `Reply: ${r.reply}`, t.email, html); try{ r.emailSent = true; r.emailSentAt = new Date(); await r.save(); t.emailSent = true; t.emailSentAt = new Date(); await t.save(); }catch(err){ console.warn('Failed to mark email sent', err.message); } }catch(e){ console.warn('Failed sending reply email', e.message); }
      // also send telegram to admin channel
      try{ await notify.sendTelegram(`Ticket #${t.id} replied by ${r.admin}`); }catch(e){}
      return res.json({ ok:true, ticket: t, reply: r });
    }catch(e){ return res.status(500).json({ ok:false, error: e.message }); }
  });
};
