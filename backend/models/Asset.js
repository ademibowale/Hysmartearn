const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const AssetSchema = new Schema({
  muxAssetId: String,
  playbackIds: Array,
  sessionId: String,
  taskId: String,
  partner: String,
  userAddress: String,
  status: String,
  metadata: Schema.Types.Mixed,
  createdAt: { type: Number, default: Math.floor(Date.now()/1000) }
});
module.exports = mongoose.models.Asset || mongoose.model('Asset', AssetSchema);
