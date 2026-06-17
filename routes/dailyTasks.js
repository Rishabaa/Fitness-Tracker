const express = require('express');
const auth = require('../middleware/auth');
const DailyTask = require('../models/DailyTask');
const User = require('../models/User');
const Water = require('../models/Water');

const router = express.Router();

// Test endpoint to check if backend is working
router.get('/test', (req, res) => {
    res.json({ 
        message: 'Daily tasks API is working',
        timestamp: new Date().toISOString()
    });
});

// Calculate BMI
const calculateBMI = (weight, height) => {
    if (!weight || !height) return null;
    const heightInMeters = height / 100;
    return weight / (heightInMeters * heightInMeters);
};

// Generate 7 tasks based on BMI
const generateTasks = (bmi) => {
    // Water intake is always the first task
    const waterTask = { id: 'water_intake', title: 'Drink 8+ glasses of water', category: 'hydration', points: 10 };
    
    // Base tasks that everyone gets
    const commonTasks = [
        { id: 'log_food', title: 'Log all meals in nutrition tracker', category: 'nutrition', points: 15 },
        { id: 'workout', title: 'Complete a workout session', category: 'exercise', points: 20 },
        { id: 'sleep', title: 'Get 7-8 hours of sleep', category: 'lifestyle', points: 15 },
    ];

    // BMI-specific tasks (4 more tasks to make 7 total)
    let bmiSpecificTasks = [];
    
    if (bmi < 18.5) {
        // Underweight - focus on gaining healthy weight
        bmiSpecificTasks = [
            { id: 'protein_rich', title: 'Eat protein-rich foods in every meal', category: 'nutrition', points: 20 },
            { id: 'strength_training', title: 'Complete strength training workout', category: 'exercise', points: 25 },
            { id: 'healthy_fats', title: 'Include healthy fats (nuts, avocados)', category: 'nutrition', points: 15 },
            { id: 'track_calories', title: 'Track daily calorie intake', category: 'nutrition', points: 15 },
        ];
    } else if (bmi >= 18.5 && bmi < 25) {
        // Normal weight - maintain healthy habits
        bmiSpecificTasks = [
            { id: 'balanced_meal', title: 'Eat a balanced meal with all food groups', category: 'nutrition', points: 15 },
            { id: 'cardio_workout', title: 'Complete 30 minutes of cardio', category: 'exercise', points: 20 },
            { id: 'strength_training', title: 'Do strength training exercises', category: 'exercise', points: 20 },
            { id: 'track_meals', title: 'Log all meals and snacks', category: 'nutrition', points: 15 },
        ];
    } else if (bmi >= 25 && bmi < 30) {
        // Overweight - focus on weight loss
        bmiSpecificTasks = [
            { id: 'calorie_deficit', title: 'Stay within calorie deficit', category: 'nutrition', points: 20 },
            { id: 'portion_control', title: 'Practice portion control', category: 'nutrition', points: 15 },
            { id: 'avoid_sugar', title: 'Avoid added sugars and processed foods', category: 'nutrition', points: 15 },
        ];
    } else {
        // Obese - intensive weight loss focus
        bmiSpecificTasks = [
            { id: 'calorie_deficit', title: 'Stay within calorie deficit', category: 'nutrition', points: 25 },
            { id: 'cardio_45min', title: 'Do 45+ minutes of cardio', category: 'exercise', points: 30 },
            { id: 'portion_control', title: 'Practice portion control', category: 'nutrition', points: 20 },
            { id: 'avoid_sugar', title: 'Avoid added sugars and processed foods', category: 'nutrition', points: 20 },
        ];
    }

    // Return exactly 7 tasks: water + 3 common + 4 BMI-specific
    return [waterTask, ...commonTasks, ...bmiSpecificTasks];
};

// Get today's tasks
router.get('/today', auth, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        // Get user info to calculate BMI
        const user = await User.findById(req.user.id);
        if (!user || !user.height || !user.weight) {
            return res.status(400).json({ message: 'Please update your height and weight in profile to get personalized tasks' });
        }
        
        // Calculate BMI
        const bmi = calculateBMI(user.weight, user.height);
        if (!bmi) {
            return res.status(400).json({ message: 'Unable to calculate BMI. Please check your height and weight.' });
        }
        
        // Generate 7 tasks based on BMI
        const availableTasks = generateTasks(bmi);
        
        // Get existing tasks for today
        const existingTasks = await DailyTask.find({ 
            userId: req.user.id, 
            date: today 
        });
        
        // Create tasks that don't exist yet
        const existingTaskIds = existingTasks.map(task => task.taskId);
        const newTasks = availableTasks.filter(task => !existingTaskIds.includes(task.id));
        
        if (newTasks.length > 0) {
            const tasksToCreate = newTasks.map(task => ({
                userId: req.user.id,
                date: today,
                taskId: task.id,
                title: task.title,
                category: task.category,
                points: task.points,
                completed: false,
                completedAt: null
            }));
            
            await DailyTask.insertMany(tasksToCreate);
        }
        
        // Get all tasks for today
        const allTasks = await DailyTask.find({ 
            userId: req.user.id, 
            date: today 
        }).sort({ createdAt: 1 });
        
        // Get water intake for today to check if water task can be completed
        const waterToday = await Water.findOne({ userId: req.user.id, date: today });
        const waterGlasses = waterToday ? waterToday.glasses : 0;
        
        // Get nutrition entries for today (check if any meals logged today)
        const todayStart = new Date(today);
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date(today);
        todayEnd.setHours(23, 59, 59, 999);
        
        const Nutrition = require('../models/Nutrition');
        const nutritionToday = await Nutrition.find({
            userId: req.user.id,
            createdAt: { $gte: todayStart, $lte: todayEnd }
        });
        const hasNutritionLogged = nutritionToday.length > 0;
        
        // Get workout entries for today
        const Workout = require('../models/Workout');
        const workoutsToday = await Workout.find({
            userId: req.user.id,
            createdAt: { $gte: todayStart, $lte: todayEnd }
        });
        const hasWorkoutLogged = workoutsToday.length > 0;
        
        // Check for specific workout types
        const hasCardioLogged = workoutsToday.some(w => 
            w.type && w.type.toLowerCase().includes('cardio')
        );
        const hasStrengthLogged = workoutsToday.some(w => 
            w.type && (w.type.toLowerCase().includes('strength') || w.type.toLowerCase().includes('weight'))
        );
        
        res.json(allTasks.map(task => {
            let canComplete = true;
            
            // Check if water task can be completed
            if (task.taskId === 'water_intake') {
                canComplete = waterGlasses >= 8;
            }
            // Check if nutrition task can be completed
            else if (task.taskId === 'log_food' || task.taskId === 'track_meals' || task.taskId === 'track_calories') {
                canComplete = hasNutritionLogged;
            }
            // Check if general workout task can be completed
            else if (task.taskId === 'workout') {
                canComplete = hasWorkoutLogged;
            }
            // Check if cardio-specific tasks can be completed
            else if (task.taskId === 'cardio_workout' || task.taskId === 'cardio_45min') {
                canComplete = hasCardioLogged;
            }
            // Check if strength training tasks can be completed
            else if (task.taskId === 'strength_training' || task.taskId === 'mixed_exercise') {
                canComplete = hasStrengthLogged || hasWorkoutLogged; // Mixed exercise can be either
            }
            
            return {
                id: task._id,
                taskId: task.taskId,
                title: task.title,
                category: task.category,
                points: task.points,
                completed: task.completed,
                completedAt: task.completedAt,
                canComplete: canComplete
            };
        }));
    } catch (err) {
        console.error('Get daily tasks error:', err);
        res.status(500).json({ message: 'Failed to get daily tasks' });
    }
});

// Toggle task completion
router.put('/:taskId/toggle', auth, async (req, res) => {
    try {
        const { taskId } = req.params;
        const today = new Date().toISOString().split('T')[0];
        
        const task = await DailyTask.findOne({
            userId: req.user.id,
            date: today,
            _id: taskId
        });
        
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        
        // Validate task completion requirements if task is not already completed
        if (!task.completed) {
            // Check if it's a water task and validate water intake
            if (task.taskId === 'water_intake') {
                const water = await Water.findOne({
                    userId: req.user.id,
                    date: today
                });
                
                if (!water || water.glasses < 8) {
                    return res.status(400).json({ 
                        message: `You need to drink at least 8 glasses of water first! You've currently drunk ${water?.glasses || 0} glasses. Please update your water intake before completing this task.`
                    });
                }
            }
            
            // Check if it's a nutrition task and validate meals logged
            else if (task.taskId === 'log_food' || task.taskId === 'track_meals' || task.taskId === 'track_calories') {
                const todayStart = new Date(today);
                todayStart.setHours(0, 0, 0, 0);
                const todayEnd = new Date(today);
                todayEnd.setHours(23, 59, 59, 999);
                
                const Nutrition = require('../models/Nutrition');
                const nutritionToday = await Nutrition.find({
                    userId: req.user.id,
                    createdAt: { $gte: todayStart, $lte: todayEnd }
                });
                
                if (nutritionToday.length === 0) {
                    return res.status(400).json({ 
                        message: `You need to log at least one meal in the Nutrition tab first! Please log your meals before completing this task.`
                    });
                }
            }
            
            // Check if it's a general workout task and validate workout logged
            else if (task.taskId === 'workout') {
                const todayStart = new Date(today);
                todayStart.setHours(0, 0, 0, 0);
                const todayEnd = new Date(today);
                todayEnd.setHours(23, 59, 59, 999);
                
                const Workout = require('../models/Workout');
                const workoutsToday = await Workout.find({
                    userId: req.user.id,
                    createdAt: { $gte: todayStart, $lte: todayEnd }
                });
                
                if (workoutsToday.length === 0) {
                    return res.status(400).json({ 
                        message: `You need to log at least one workout in the Workouts tab first! Please log your workout before completing this task.`
                    });
                }
            }
            
            // Check if it's a cardio-specific task and validate cardio workout logged
            else if (task.taskId === 'cardio_workout' || task.taskId === 'cardio_45min') {
                const todayStart = new Date(today);
                todayStart.setHours(0, 0, 0, 0);
                const todayEnd = new Date(today);
                todayEnd.setHours(23, 59, 59, 999);
                
                const Workout = require('../models/Workout');
                const workoutsToday = await Workout.find({
                    userId: req.user.id,
                    createdAt: { $gte: todayStart, $lte: todayEnd }
                });
                
                const hasCardio = workoutsToday.some(w => 
                    w.type && w.type.toLowerCase().includes('cardio')
                );
                
                if (!hasCardio) {
                    return res.status(400).json({ 
                        message: `You need to log a cardio workout in the Workouts tab first! Please log your cardio workout before completing this task.`
                    });
                }
            }
            
            // Check if it's a strength training task and validate strength workout logged
            else if (task.taskId === 'strength_training') {
                const todayStart = new Date(today);
                todayStart.setHours(0, 0, 0, 0);
                const todayEnd = new Date(today);
                todayEnd.setHours(23, 59, 59, 999);
                
                const Workout = require('../models/Workout');
                const workoutsToday = await Workout.find({
                    userId: req.user.id,
                    createdAt: { $gte: todayStart, $lte: todayEnd }
                });
                
                const hasStrength = workoutsToday.some(w => 
                    w.type && (w.type.toLowerCase().includes('strength') || w.type.toLowerCase().includes('weight'))
                );
                
                if (!hasStrength) {
                    return res.status(400).json({ 
                        message: `You need to log a strength training workout in the Workouts tab first! Please log your strength training workout before completing this task.`
                    });
                }
            }
            
            // Check if it's a mixed exercise task (can be either cardio or strength)
            else if (task.taskId === 'mixed_exercise') {
                const todayStart = new Date(today);
                todayStart.setHours(0, 0, 0, 0);
                const todayEnd = new Date(today);
                todayEnd.setHours(23, 59, 59, 999);
                
                const Workout = require('../models/Workout');
                const workoutsToday = await Workout.find({
                    userId: req.user.id,
                    createdAt: { $gte: todayStart, $lte: todayEnd }
                });
                
                if (workoutsToday.length === 0) {
                    return res.status(400).json({ 
                        message: `You need to log workouts in the Workouts tab first! Please log your workouts before completing this task.`
                    });
                }
            }
        }
        
        // Toggle completion - SAVE TO DATABASE
        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date() : null;
        await task.save();
        
        // Get updated user data
        const user = await User.findById(req.user.id);
        
        // Award points if completing - SAVE TO DATABASE
        if (task.completed) {
            // Update user's total points in database
            await User.findByIdAndUpdate(
                req.user.id,
                { $inc: { totalPoints: task.points } },
                { new: true }
            );
            
            // Check if all tasks are completed today
            const allTasks = await DailyTask.find({ 
                userId: req.user.id, 
                date: today 
            });
            const allCompleted = allTasks.length === 7 && allTasks.every(t => t.completed);
            
            if (allCompleted) {
                // Update streak - SAVE TO DATABASE
                const lastLogin = user.lastLoginDate;
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];
                
                let newStreak = user.currentStreak || 0;
                if (lastLogin === yesterdayStr || lastLogin === today) {
                    // Continue streak
                    if (lastLogin === yesterdayStr) {
                        newStreak += 1;
                    }
                } else if (lastLogin !== today) {
                    // Reset streak if missed a day
                    newStreak = 1;
                }
                
                // Save streak and last login date to database
                const updatedUser = await User.findByIdAndUpdate(
                    req.user.id, 
                    {
                        currentStreak: newStreak,
                        lastLoginDate: today
                    },
                    { new: true }
                );
                
                // Check for level achievements (completing all tasks) - SAVE TO DATABASE
                const checkAchievements = require('./achievements').checkAchievements;
                if (checkAchievements) {
                    await checkAchievements(req.user.id, updatedUser.totalPoints, newStreak);
                }
            }
        } else {
            // Remove points if uncompleting - SAVE TO DATABASE
            await User.findByIdAndUpdate(
                req.user.id,
                { $inc: { totalPoints: -task.points } },
                { new: true }
            );
        }
        
        res.json({
            id: task._id,
            taskId: task.taskId,
            title: task.title,
            category: task.category,
            points: task.points,
            completed: task.completed,
            completedAt: task.completedAt
        });
    } catch (err) {
        console.error('Toggle task error:', err);
        res.status(500).json({ message: 'Failed to toggle task' });
    }
});

// Get task completion statistics
router.get('/stats', auth, async (req, res) => {
    try {
        const { days = 7 } = req.query;
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - parseInt(days));
        
        const tasks = await DailyTask.find({
            userId: req.user.id,
            date: {
                $gte: startDate.toISOString().split('T')[0],
                $lte: endDate.toISOString().split('T')[0]
            }
        });
        
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.completed).length;
        const totalPoints = tasks
            .filter(task => task.completed)
            .reduce((sum, task) => sum + task.points, 0);
        
        res.json({
            totalTasks,
            completedTasks,
            completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
            totalPoints
        });
    } catch (err) {
        console.error('Get task stats error:', err);
        res.status(500).json({ message: 'Failed to get task statistics' });
    }
});

module.exports = router;

