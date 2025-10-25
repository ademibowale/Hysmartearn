const express = require('express');
const router = express.Router();
const TaskModel = require('./models/Task'); // We'll add Task model
const auth = require('./middleware/auth');
const apiKeyAuth = require('./middleware/apiKeyAuth');

// Admin-only CRUD for tasks - require admin role or API key
router.get('/api/admin/tasks', auth(['admin']), async (req, res) => {
  const list = await TaskModel.find({}).lean();
  res.json({ success:true, data: list });
});

router.post('/api/admin/tasks', auth(['admin']), async (req, res) => {
  try {
    const data = req.body;
    const t = new TaskModel(data);
    await t.save();
    res.json({ success:true, data: t });
  } catch (err) { res.status(500).json({ success:false, error: err.message }); }
});

router.put('/api/admin/tasks/:id', auth(['admin']), async (req, res) => {
  try {
    const id = req.params.id;
    const updated = await TaskModel.findByIdAndUpdate(id, req.body, { new:true }).lean();
    res.json({ success:true, data: updated });
  } catch (err) { res.status(500).json({ success:false, error: err.message }); }
});

router.delete('/api/admin/tasks/:id', auth(['admin']), async (req, res) => {
  try {
    const id = req.params.id;
    await TaskModel.findByIdAndDelete(id);
    res.json({ success:true });
  } catch (err) { res.status(500).json({ success:false, error: err.message }); }
});

module.exports = router;
