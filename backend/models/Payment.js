const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PaymentSchema = new Schema({
  eventId: String,
  to: String,
  token: String,
  amountRaw: String,
  amountPaidRaw: String,
  txHash: String,
  createdAt: Number
});

module.exports = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
