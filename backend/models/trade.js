// models/trade.js
const mongoose = require('mongoose');
const TradeSchema = new mongoose.Schema({
  userUid: { type: String, ref: 'User' },
  pair: { type: String },
  type: { type: String },
  amount: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('Trade', TradeSchema);
