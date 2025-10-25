const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const RevocationSchema = new Schema({
  jti: String,
  reason: String,
  revokedAt: { type: Number, default: Math.floor(Date.now()/1000) }
});

module.exports = mongoose.models.Revocation || mongoose.model('Revocation', RevocationSchema);
