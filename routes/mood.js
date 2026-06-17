const express = require('express');
const auth = require('../middleware/auth');
const Mood = require('../models/Mood');

const router = express.Router();

// Get all mood entries for current user
router.get('/', auth, async (req, res) => {
    const moods = await Mood.find({ userId: req.user.id }).lean();
    res.json(moods.map(m => ({ ...m, id: m._id })));
});

// Create mood entry
router.post('/', auth, async (req, res) => {
    const { date, mood, energy, stress, sleep, notes } = req.body;
    if (!date || !mood || typeof energy !== 'number' || typeof stress !== 'number' || typeof sleep !== 'number') {
        return res.status(400).json({ error: 'date, mood, energy, stress, sleep required' });
    }
    const created = await Mood.create({ 
        userId: req.user.id, 
        date, 
        mood, 
        energy, 
        stress, 
        sleep, 
        notes: notes || '' 
    });
    res.status(201).json({ ...created.toObject(), id: created._id });
});

// Update mood entry
router.put('/:id', auth, async (req, res) => {
    const allowed = ['date', 'mood', 'energy', 'stress', 'sleep', 'notes'];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    const updated = await Mood.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, updates, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'Mood entry not found' });
    res.json({ ...updated, id: updated._id });
});

// Delete mood entry
router.delete('/:id', auth, async (req, res) => {
    const result = await Mood.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Mood entry not found' });
    res.status(204).send();
});

module.exports = router;
