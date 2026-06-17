const express = require('express');
const auth = require('../middleware/auth');
const Workout = require('../models/Workout');

const router = express.Router();

// Get all workouts for current user
router.get('/', auth, async (req, res) => {
    const workouts = await Workout.find({ userId: req.user.id }).lean();
    res.json(workouts.map(w => ({ ...w, id: w._id })));
});

// Create workout
router.post('/', auth, async (req, res) => {
    const { date, type, durationMins, notes } = req.body;
    if (!date || !type || typeof durationMins !== 'number') {
        return res.status(400).json({ error: 'date, type, durationMins required' });
    }
    const created = await Workout.create({ userId: req.user.id, date, type, durationMins, notes: notes || '' });
    res.status(201).json({ ...created.toObject(), id: created._id });
});

// Update workout
router.put('/:id', auth, async (req, res) => {
    const allowed = ['date', 'type', 'durationMins', 'notes'];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    const updated = await Workout.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, updates, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'Workout not found' });
    res.json({ ...updated, id: updated._id });
});

// Delete workout
router.delete('/:id', auth, async (req, res) => {
    const result = await Workout.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Workout not found' });
    res.status(204).send();
});

module.exports = router;


