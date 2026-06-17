const express = require('express');
const auth = require('../middleware/auth');
const Nutrition = require('../models/Nutrition');

const router = express.Router();

// Get all nutrition entries for current user
router.get('/', auth, async (req, res) => {
    const nutrition = await Nutrition.find({ userId: req.user.id }).lean();
    res.json(nutrition.map(n => ({ ...n, id: n._id })));
});

// Create nutrition entry
router.post('/', auth, async (req, res) => {
    const { date, meal, mealType, food, calories, protein, carbs, fat, amount, serving, description, notes } = req.body;
    if (!date || !meal || !food || typeof calories !== 'number') {
        return res.status(400).json({ error: 'date, meal, food, calories required' });
    }
    const created = await Nutrition.create({ 
        userId: req.user.id, 
        date, 
        meal, 
        mealType: mealType || 'meal',
        food, 
        calories, 
        protein: protein || 0, 
        carbs: carbs || 0, 
        fat: fat || 0, 
        amount: amount || '',
        serving: serving || '',
        description: description || '',
        notes: notes || '' 
    });
    res.status(201).json({ ...created.toObject(), id: created._id });
});

// Update nutrition entry
router.put('/:id', auth, async (req, res) => {
    const allowed = ['date', 'meal', 'mealType', 'food', 'calories', 'protein', 'carbs', 'fat', 'amount', 'serving', 'description', 'notes'];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    const updated = await Nutrition.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, updates, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'Nutrition entry not found' });
    res.json({ ...updated, id: updated._id });
});

// Delete nutrition entry
router.delete('/:id', auth, async (req, res) => {
    const result = await Nutrition.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Nutrition entry not found' });
    res.status(204).send();
});

module.exports = router;
