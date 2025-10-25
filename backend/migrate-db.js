
require('dotenv').config();
const { mongoose } = require('./models');
(async ()=>{ try{ await mongoose.authenticate(); await mongoose.sync({ alter:true }); console.log('DB synced'); process.exit(0);}catch(e){ console.error(e); process.exit(1);} })();
