/* backend/models/AffiliatePayout.js */
const mongoose = require('mongoose');
const AffiliatePayoutSchema = new mongoose.Schema({
  provider: { type: String },
  providerTxId: { type: String },
  tokenAddress: { type: String },
  amount: { type: Number },
  receivedAt: { type: Date, default: Date.now },
  onchainTxHash: { type: String },
  rawData: { type: Object },
  reconciled: { type: Boolean, default: false }
});
module.exports = mongoose.models.AffiliatePayout || mongoose.model('AffiliatePayout', AffiliatePayoutSchema);
