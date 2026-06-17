const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

router.get('/me', auth, async (req, res) => {
    const me = await User.findById(req.user.id).lean();
    if (!me) return res.status(404).json({ error: 'User not found' });
    const { _id, name, email, createdAt } = me;
    res.json({ id: _id, name, email, createdAt });
});

router.put('/me', auth, async (req, res) => {
    const updates = {};
    if (typeof req.body.name === 'string' && req.body.name.trim()) updates.name = req.body.name.trim();
    const me = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).lean();
    if (!me) return res.status(404).json({ error: 'User not found' });
    const { _id, name, email, createdAt } = me;
    res.json({ id: _id, name, email, createdAt });
});

// Update user profile (name, height, weight, age)
router.put('/profile', auth, async (req, res) => {
    try {
        const { name, height, weight, age } = req.body;

        // Validate required fields
        if (!name || name.trim() === '') {
            return res.status(400).json({ error: 'Name is required' });
        }

        if (!height || isNaN(height) || height <= 0 || height > 300) {
            return res.status(400).json({ error: 'Height must be a valid number between 1 and 300 cm' });
        }

        if (!weight || isNaN(weight) || weight <= 0 || weight > 1000) {
            return res.status(400).json({ error: 'Weight must be a valid number between 1 and 1000 kg' });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { 
                name: name.trim(),
                height: Number(height),
                weight: Number(weight),
                ...(age && !isNaN(age) && { age: Number(age) })
            },
            { new: true }
        ).select('-passwordHash');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ 
            message: 'Profile updated successfully', 
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                height: user.height,
                weight: user.weight,
                age: user.age,
                fitnessGoal: user.fitnessGoal,
                totalPoints: user.totalPoints,
                currentStreak: user.currentStreak
            }
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
});

module.exports = router;


