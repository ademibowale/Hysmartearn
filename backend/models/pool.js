// models/pool.js - converted mongoose schema with refs
const mongoose = require('mongoose');
const PoolSchema = new mongoose.Schema({
  name: { type: String },
  type: { type: String },
  apy: { type: Number, default: 0 },
  metadata: { type: Object }
}, { timestamps: true });

module.exports = mongoose.model('Pool', PoolSchema);
