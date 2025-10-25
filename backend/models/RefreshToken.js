const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const RefreshTokenSchema = new Schema({
  token: String,
  userId: String,
  expiresAt: Number,
  revoked: { type: Boolean, default: false },
  createdAt: { type: Number, default: Math.floor(Date.now()/1000) }
});

module.exports = mongoose.models.RefreshToken || mongoose.model('RefreshToken', RefreshTokenSchema);
