const express = require('express');
const auth = require('../middleware/auth');
const Water = require('../models/Water');

const router = express.Router();

// Get today's water intake
router.get('/today', auth, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const water = await Water.findOne({ userId: req.user.id, date: today });
        
        if (!water) {
            return res.json({ glasses: 0, goal: 8, date: today });
        }
        
        res.json({
            id: water._id,
            glasses: water.glasses,
            goal: water.goal,
            date: water.date
        });
    } catch (err) {
        console.error('Get water error:', err);
        res.status(500).json({ message: 'Failed to get water intake' });
    }
});

// Add water (increment glasses)
router.post('/add', auth, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const { glasses = 1 } = req.body;
        
        const water = await Water.findOneAndUpdate(
            { userId: req.user.id, date: today },
            { 
                $inc: { glasses: glasses },
                $setOnInsert: { goal: 8 }
            },
            { 
                upsert: true, 
                new: true 
            }
        );
        
        res.json({
            id: water._id,
            glasses: water.glasses,
            goal: water.goal,
            date: water.date
        });
    } catch (err) {
        console.error('Add water error:', err);
        res.status(500).json({ message: 'Failed to add water' });
    }
});

// Remove water (decrement glasses)
router.post('/remove', auth, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const { glasses = 1 } = req.body;
        
        const water = await Water.findOneAndUpdate(
            { userId: req.user.id, date: today },
            { $inc: { glasses: -glasses } },
            { new: true }
        );
        
        if (!water) {
            return res.status(404).json({ message: 'No water intake found for today' });
        }
        
        // Ensure glasses doesn't go below 0
        if (water.glasses < 0) {
            water.glasses = 0;
            await water.save();
        }
        
        res.json({
            id: water._id,
            glasses: water.glasses,
            goal: water.goal,
            date: water.date
        });
    } catch (err) {
        console.error('Remove water error:', err);
        res.status(500).json({ message: 'Failed to remove water' });
    }
});

// Set custom water goal
router.put('/goal', auth, async (req, res) => {
    try {
        const { goal } = req.body;
        if (typeof goal !== 'number' || goal < 1) {
            return res.status(400).json({ message: 'Goal must be a positive number' });
        }
        
        const today = new Date().toISOString().split('T')[0];
        const water = await Water.findOneAndUpdate(
            { userId: req.user.id, date: today },
            { goal },
            { upsert: true, new: true }
        );
        
        res.json({
            id: water._id,
            glasses: water.glasses,
            goal: water.goal,
            date: water.date
        });
    } catch (err) {
        console.error('Set water goal error:', err);
        res.status(500).json({ message: 'Failed to set water goal' });
    }
});

// Get water history
router.get('/history', auth, async (req, res) => {
    try {
        const { days = 7 } = req.query;
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - parseInt(days));
        
        const waterHistory = await Water.find({
            userId: req.user.id,
            date: {
                $gte: startDate.toISOString().split('T')[0],
                $lte: endDate.toISOString().split('T')[0]
            }
        }).sort({ date: -1 });
        
        res.json(waterHistory.map(water => ({
            id: water._id,
            glasses: water.glasses,
            goal: water.goal,
            date: water.date
        })));
    } catch (err) {
        console.error('Get water history error:', err);
        res.status(500).json({ message: 'Failed to get water history' });
    }
});

module.exports = router;
















