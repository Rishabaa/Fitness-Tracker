const express = require('express');
const auth = require('../middleware/auth');
const { calculateStreak, updateStreakOnLogin, getStreakStats } = require('../utils/streakCalculator');
const User = require('../models/User');

const router = express.Router();

// Get current streak
router.get('/current', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.json({
            currentStreak: user.currentStreak || 0,
            lastLoginDate: user.lastLoginDate
        });
    } catch (err) {
        console.error('Get current streak error:', err);
        res.status(500).json({ message: 'Failed to get current streak' });
    }
});

// Get streak statistics
router.get('/stats', auth, async (req, res) => {
    try {
        const stats = await getStreakStats(req.user.id);
        res.json(stats);
    } catch (err) {
        console.error('Get streak stats error:', err);
        res.status(500).json({ message: 'Failed to get streak statistics' });
    }
});

// Manually update streak (for testing or admin purposes)
router.post('/update', auth, async (req, res) => {
    try {
        const newStreak = await updateStreakOnLogin(req.user.id);
        res.json({
            currentStreak: newStreak,
            message: 'Streak updated successfully'
        });
    } catch (err) {
        console.error('Update streak error:', err);
        res.status(500).json({ message: 'Failed to update streak' });
    }
});

// Get streak history (last 30 days)
router.get('/history', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        // Generate last 30 days of login history
        const history = [];
        const today = new Date();
        
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            // Check if user logged in on this date
            const loggedIn = user.lastLoginDate && user.lastLoginDate >= dateStr;
            
            history.push({
                date: dateStr,
                loggedIn: !!loggedIn
            });
        }
        
        res.json(history);
    } catch (err) {
        console.error('Get streak history error:', err);
        res.status(500).json({ message: 'Failed to get streak history' });
    }
});

// Get streak milestones
router.get('/milestones', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const currentStreak = user.currentStreak || 0;
        const milestones = [
            { days: 3, achieved: currentStreak >= 3, title: 'Getting Started', icon: '🌱' },
            { days: 7, achieved: currentStreak >= 7, title: 'Week Warrior', icon: '🔥' },
            { days: 15, achieved: currentStreak >= 15, title: 'Consistency Champion', icon: '⚡' },
            { days: 30, achieved: currentStreak >= 30, title: 'Monthly Master', icon: '💎' },
            { days: 60, achieved: currentStreak >= 60, title: 'Habit Hero', icon: '🏆' },
            { days: 100, achieved: currentStreak >= 100, title: 'Century Streak', icon: '👑' }
        ];
        
        res.json({
            currentStreak,
            milestones
        });
    } catch (err) {
        console.error('Get streak milestones error:', err);
        res.status(500).json({ message: 'Failed to get streak milestones' });
    }
});

module.exports = router;
















