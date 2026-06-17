const express = require('express');
const auth = require('../middleware/auth');
const Goal = require('../models/Goal');

const router = express.Router();

// Get goals for current user
router.get('/', auth, async (req, res) => {
    const goals = await Goal.find({ userId: req.user.id }).lean();
    res.json(goals.map(g => ({ ...g, id: g._id })));
});

// Create goal
router.post('/', auth, async (req, res) => {
    const { title, target, dueDate } = req.body;
    if (!title || target === undefined) {
        return res.status(400).json({ error: 'title and target required' });
    }
    const created = await Goal.create({ userId: req.user.id, title, target, dueDate: dueDate || null, progress: 0 });
    res.status(201).json({ ...created.toObject(), id: created._id });
});

// Update goal
router.put('/:id', auth, async (req, res) => {
    const allowed = ['title', 'target', 'dueDate', 'progress'];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    const updated = await Goal.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, updates, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'Goal not found' });
    res.json({ ...updated, id: updated._id });
});

// Delete goal
router.delete('/:id', auth, async (req, res) => {
    const result = await Goal.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Goal not found' });
    res.status(204).send();
});

module.exports = router;


