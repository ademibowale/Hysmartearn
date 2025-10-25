/* backend/models/TaskCompletion.js */
const mongoose = require('mongoose');
const TaskCompletionSchema = new mongoose.Schema({
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  providerProof: { type: Object },
  verified: { type: Boolean, default: false },
  verifiedAt: { type: Date },
  rewardAmount: { type: Number },
  payoutScheduled: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.models.TaskCompletion || mongoose.model('TaskCompletion', TaskCompletionSchema);
