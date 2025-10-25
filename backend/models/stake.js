// models/stake.js - converted mongoose schema with refs
const mongoose = require('mongoose');
const StakeSchema = new mongoose.Schema({
  userUid: { type: String, ref: 'User', required: true },
  poolId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pool', required: true },
  amount: { type: Number, default: 0 },
  status: { type: String, default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('Stake', StakeSchema);
