const express = require('express');
const auth = require('../middleware/auth');
const Achievement = require('../models/Achievement');
const User = require('../models/User');
const DailyTask = require('../models/DailyTask');
const Water = require('../models/Water');

const router = express.Router();

// Check and award achievements based on user progress
const checkAchievements = async (userId, totalPoints, currentStreak) => {
    const existingAchievements = await Achievement.find({ userId });
    const earnedIds = existingAchievements.map(a => a.achievementId);
    const newAchievements = [];
    
    // Points-based achievements
    if (totalPoints >= 100 && !earnedIds.includes('first_100')) {
        newAchievements.push({
            userId,
            achievementId: 'first_100',
            title: 'First 100 Points!',
            description: 'You earned your first 100 points!',
            icon: '🎯',
            type: 'points',
            points: 25
        });
    }
    
    if (totalPoints >= 500 && !earnedIds.includes('point_master')) {
        newAchievements.push({
            userId,
            achievementId: 'point_master',
            title: 'Point Master!',
            description: 'You earned 500 points!',
            icon: '🏆',
            type: 'points',
            points: 50
        });
    }
    
    if (totalPoints >= 1000 && !earnedIds.includes('point_legend')) {
        newAchievements.push({
            userId,
            achievementId: 'point_legend',
            title: 'Point Legend!',
            description: 'You earned 1000 points!',
            icon: '👑',
            type: 'points',
            points: 100
        });
    }
    
    // Streak-based achievements
    if (currentStreak >= 7 && !earnedIds.includes('streak_7')) {
        newAchievements.push({
            userId,
            achievementId: 'streak_7',
            title: 'Week Warrior!',
            description: '7-day streak achieved!',
            icon: '🔥',
            type: 'streak',
            points: 30
        });
    }
    
    if (currentStreak >= 15 && !earnedIds.includes('streak_15')) {
        newAchievements.push({
            userId,
            achievementId: 'streak_15',
            title: 'Consistency Champion!',
            description: '15-day streak achieved!',
            icon: '⚡',
            type: 'streak',
            points: 60
        });
    }
    
    if (currentStreak >= 30 && !earnedIds.includes('streak_30')) {
        newAchievements.push({
            userId,
            achievementId: 'streak_30',
            title: 'Monthly Master!',
            description: '30-day streak achieved!',
            icon: '💎',
            type: 'streak',
            points: 150
        });
    }
    
    // Water-based achievements
    const today = new Date().toISOString().split('T')[0];
    const waterToday = await Water.findOne({ userId, date: today });
    if (waterToday && waterToday.glasses >= 8 && !earnedIds.includes('hydration_hero')) {
        newAchievements.push({
            userId,
            achievementId: 'hydration_hero',
            title: 'Hydration Hero!',
            description: 'You drank 8+ glasses of water!',
            icon: '💧',
            type: 'nutrition',
            points: 15
        });
    }
    
    // Task completion achievements
    const todayTasks = await DailyTask.find({ userId, date: today });
    const completedToday = todayTasks.filter(task => task.completed).length;
    
    if (completedToday === todayTasks.length && todayTasks.length > 0 && !earnedIds.includes('task_master')) {
        newAchievements.push({
            userId,
            achievementId: 'task_master',
            title: 'Task Master!',
            description: 'You completed all your daily tasks!',
            icon: '✅',
            type: 'milestone',
            points: 40
        });
    }
    
    // Create new achievements
    if (newAchievements.length > 0) {
        await Achievement.insertMany(newAchievements);
        
        // Award bonus points
        const bonusPoints = newAchievements.reduce((sum, achievement) => sum + achievement.points, 0);
        await User.findByIdAndUpdate(userId, { $inc: { totalPoints: bonusPoints } });
    }
    
    return newAchievements;
};

// Get user's achievements
router.get('/', auth, async (req, res) => {
    try {
        const achievements = await Achievement.find({ userId: req.user.id })
            .sort({ earnedAt: -1 });
        
        res.json(achievements.map(achievement => ({
            id: achievement._id,
            achievementId: achievement.achievementId,
            title: achievement.title,
            description: achievement.description,
            icon: achievement.icon,
            type: achievement.type,
            earnedAt: achievement.earnedAt,
            points: achievement.points
        })));
    } catch (err) {
        console.error('Get achievements error:', err);
        res.status(500).json({ message: 'Failed to get achievements' });
    }
});

// Check for new achievements (call this when user completes tasks, etc.)
router.post('/check', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const newAchievements = await checkAchievements(
            req.user.id, 
            user.totalPoints, 
            user.currentStreak
        );
        
        res.json({
            newAchievements: newAchievements.map(achievement => ({
                id: achievement._id,
                achievementId: achievement.achievementId,
                title: achievement.title,
                description: achievement.description,
                icon: achievement.icon,
                type: achievement.type,
                earnedAt: achievement.earnedAt,
                points: achievement.points
            })),
            totalNewAchievements: newAchievements.length
        });
    } catch (err) {
        console.error('Check achievements error:', err);
        res.status(500).json({ message: 'Failed to check achievements' });
    }
});

// Get achievement statistics
router.get('/stats', auth, async (req, res) => {
    try {
        const achievements = await Achievement.find({ userId: req.user.id });
        
        const stats = {
            total: achievements.length,
            byType: {},
            totalBonusPoints: achievements.reduce((sum, a) => sum + a.points, 0)
        };
        
        achievements.forEach(achievement => {
            const type = achievement.type;
            stats.byType[type] = (stats.byType[type] || 0) + 1;
        });
        
        res.json(stats);
    } catch (err) {
        console.error('Get achievement stats error:', err);
        res.status(500).json({ message: 'Failed to get achievement statistics' });
    }
});

module.exports = router;
















