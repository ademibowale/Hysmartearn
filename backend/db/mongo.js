// mongo.js - mongoose connection helper
const mongoose = require('mongoose');
require('dotenv').config();

async function connect() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hysmartearn';
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  return mongoose;
}

module.exports = { connect };
