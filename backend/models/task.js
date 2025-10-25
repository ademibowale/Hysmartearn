// models/task.js
const mongoose = require('mongoose');
const TaskSchema = new mongoose.Schema({
  userUid: { type: String, ref: 'User' },
  title: { type: String },
  type: { type: String },
  reward: { type: Number, default: 0 },
  progress: { type: Number, default: 0 },
  total: { type: Number, default: 1 },
  status: { type: String, default: 'open' }
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);
