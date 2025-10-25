const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CommissionSchema = new Schema({
  partner: String,
  type: String,
  amount: String, // store raw integer as string
  token: String,
  toUser: String,
  taskId: String,
  status: { type: String, default: 'pending' },
  error: String,
  createdAt: Number,
  paidAt: Number,
  txHash: String
});

module.exports = mongoose.models.Commission || mongoose.model('Commission', CommissionSchema);
