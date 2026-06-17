const express = require('express');
const auth = require('../middleware/auth');
const CompletedTask = require('../models/CompletedTask');
const DailyTask = require('../models/DailyTask');

const router = express.Router();

// Save a completed task as an achievement
router.post('/', auth, async (req, res) => {
    try {
        const { taskId, notes = '' } = req.body;
        const today = new Date().toISOString().split('T')[0];
        
        // Find the original daily task
        const originalTask = await DailyTask.findOne({
            userId: req.user.id,
            date: today,
            _id: taskId
        });
        
        if (!originalTask) {
            return res.status(404).json({ message: 'Task not found' });
        }
        
        if (!originalTask.completed) {
            return res.status(400).json({ message: 'Task is not completed yet' });
        }
        
        // Check if already saved as completed task
        const existingCompletedTask = await CompletedTask.findOne({
            userId: req.user.id,
            originalTaskId: taskId,
            completedDate: today
        });
        
        if (existingCompletedTask) {
            return res.status(400).json({ message: 'Task already saved as achievement' });
        }
        
        // Create completed task record
        const completedTask = new CompletedTask({
            userId: req.user.id,
            taskId: originalTask.taskId,
            title: originalTask.title,
            category: originalTask.category,
            points: originalTask.points,
            completedDate: today,
            completedAt: originalTask.completedAt,
            notes,
            originalTaskId: taskId
        });
        
        await completedTask.save();
        
        res.json({
            id: completedTask._id,
            taskId: completedTask.taskId,
            title: completedTask.title,
            category: completedTask.category,
            points: completedTask.points,
            completedDate: completedTask.completedDate,
            completedAt: completedTask.completedAt,
            notes: completedTask.notes
        });
    } catch (err) {
        console.error('Save completed task error:', err);
        res.status(500).json({ message: 'Failed to save completed task' });
    }
});

// Get user's completed tasks (achievements)
router.get('/', auth, async (req, res) => {
    try {
        const { limit = 50, offset = 0, category } = req.query;
        
        const query = { userId: req.user.id };
        if (category) {
            query.category = category;
        }
        
        const completedTasks = await CompletedTask.find(query)
            .sort({ completedAt: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(offset));
        
        res.json(completedTasks.map(task => ({
            id: task._id,
            taskId: task.taskId,
            title: task.title,
            category: task.category,
            points: task.points,
            completedDate: task.completedDate,
            completedAt: task.completedAt,
            notes: task.notes
        })));
    } catch (err) {
        console.error('Get completed tasks error:', err);
        res.status(500).json({ message: 'Failed to get completed tasks' });
    }
});

// Get completed task statistics
router.get('/stats', auth, async (req, res) => {
    try {
        const { days = 30 } = req.query;
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - parseInt(days));
        
        const startDateString = startDate.toISOString().split('T')[0];
        const endDateString = endDate.toISOString().split('T')[0];
        
        const completedTasks = await CompletedTask.find({
            userId: req.user.id,
            completedDate: {
                $gte: startDateString,
                $lte: endDateString
            }
        });
        
        const totalTasks = completedTasks.length;
        const totalPoints = completedTasks.reduce((sum, task) => sum + task.points, 0);
        
        const tasksByCategory = completedTasks.reduce((acc, task) => {
            acc[task.category] = (acc[task.category] || 0) + 1;
            return acc;
        }, {});
        
        res.json({
            totalTasks,
            totalPoints,
            tasksByCategory,
            averageTasksPerDay: days > 0 ? Math.round((totalTasks / days) * 10) / 10 : 0
        });
    } catch (err) {
        console.error('Get completed task stats error:', err);
        res.status(500).json({ message: 'Failed to get completed task statistics' });
    }
});

// Get recent achievements (last 10)
router.get('/recent', auth, async (req, res) => {
    try {
        const recentTasks = await CompletedTask.find({ userId: req.user.id })
            .sort({ completedAt: -1 })
            .limit(10);
        
        res.json(recentTasks.map(task => ({
            id: task._id,
            taskId: task.taskId,
            title: task.title,
            category: task.category,
            points: task.points,
            completedDate: task.completedDate,
            completedAt: task.completedAt,
            notes: task.notes
        })));
    } catch (err) {
        console.error('Get recent achievements error:', err);
        res.status(500).json({ message: 'Failed to get recent achievements' });
    }
});

module.exports = router;
