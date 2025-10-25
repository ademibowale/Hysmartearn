/* backend/models/Payout.js */
const mongoose = require('mongoose');
const PayoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userWallet: { type: String },
  amount: { type: Number },
  tokenAddress: { type: String },
  platformFeePercent: { type: Number, default: parseFloat(process.env.PLATFORM_FEE_PERCENT||20) },
  adminShare: { type: Number },
  userShare: { type: Number },
  status: { type: String, enum: ['queued','processing','sent','failed','confirmed'], default: 'queued' },
  txHash: { type: String },
  attemptCount: { type: Number, default: 0 },
  idempotencyKey: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
module.exports = mongoose.models.Payout || mongoose.model('Payout', PayoutSchema);
