const User = require('../models/User');
const DailyTask = require('../models/DailyTask');
const Water = require('../models/Water');

// Calculate user's current streak based on daily login
const calculateStreak = async (userId) => {
    try {
        const user = await User.findById(userId);
        if (!user) return 0;
        
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        // If user has never logged in, streak is 0
        if (!user.lastLoginDate) return 0;
        
        // If last login was today, check if it's consecutive
        if (user.lastLoginDate === today) {
            return user.currentStreak || 0;
        }
        
        // If last login was yesterday, increment streak
        if (user.lastLoginDate === yesterdayStr) {
            const newStreak = (user.currentStreak || 0) + 1;
            await User.findByIdAndUpdate(userId, { currentStreak: newStreak });
            return newStreak;
        }
        
        // If last login was more than 1 day ago, reset streak
        if (user.lastLoginDate < yesterdayStr) {
            await User.findByIdAndUpdate(userId, { currentStreak: 1 });
            return 1;
        }
        
        return user.currentStreak || 0;
    } catch (error) {
        console.error('Error calculating streak:', error);
        return 0;
    }
};

// Update streak when user logs in
const updateStreakOnLogin = async (userId) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const user = await User.findById(userId);
        
        if (!user) return 0;
        
        // If user already logged in today, don't update streak
        if (user.lastLoginDate === today) {
            return user.currentStreak || 0;
        }
        
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        let newStreak = 1; // Default for first login or broken streak
        
        // If last login was yesterday, continue the streak
        if (user.lastLoginDate === yesterdayStr) {
            newStreak = (user.currentStreak || 0) + 1;
        }
        
        // Update user's streak and last login date
        await User.findByIdAndUpdate(userId, {
            currentStreak: newStreak,
            lastLoginDate: today
        });
        
        return newStreak;
    } catch (error) {
        console.error('Error updating streak on login:', error);
        return 0;
    }
};

// Get streak statistics
const getStreakStats = async (userId) => {
    try {
        const user = await User.findById(userId);
        if (!user) {
            return { currentStreak: 0, longestStreak: 0, totalDays: 0 };
        }
        
        // Calculate total days since registration
        const registrationDate = new Date(user.createdAt);
        const today = new Date();
        const totalDays = Math.ceil((today - registrationDate) / (1000 * 60 * 60 * 24));
        
        return {
            currentStreak: user.currentStreak || 0,
            longestStreak: user.currentStreak || 0, // We'll implement longest streak tracking later
            totalDays: totalDays,
            lastLoginDate: user.lastLoginDate
        };
    } catch (error) {
        console.error('Error getting streak stats:', error);
        return { currentStreak: 0, longestStreak: 0, totalDays: 0 };
    }
};

module.exports = {
    calculateStreak,
    updateStreakOnLogin,
    getStreakStats
};
















