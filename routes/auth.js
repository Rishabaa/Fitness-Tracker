const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { updateStreakOnLogin } = require('../utils/streakCalculator');

const router = express.Router();

router.post('/signup', async (req, res) => {
    try {
        const { name, email, password, height, weight, age } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'name, email, password required' });
        }
        const exists = await User.findOne({ email: email.toLowerCase() });
        if (exists) {
            return res.status(409).json({ message: 'Email already registered' });
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const newUser = await User.create({ 
            name, 
            email: email.toLowerCase(), 
            passwordHash,
            height: height || null,
            weight: weight || null,
            age: age || null
        });
        const token = jwt.sign({ id: newUser._id, email: newUser.email }, process.env.JWT_SECRET || 'dev_secret_change_me', { expiresIn: '7d' });
        return res.status(201).json({ 
            token, 
            user: { 
                id: newUser._id, 
                name: newUser.name, 
                email: newUser.email, 
                height: newUser.height, 
                weight: newUser.weight,
                age: newUser.age,
                fitnessGoal: newUser.fitnessGoal,
                totalPoints: newUser.totalPoints,
                currentStreak: newUser.currentStreak
            } 
        });
    } catch (err) {
        console.error('Signup error:', err);
        return res.status(500).json({ message: 'Registration failed' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'email and password required' });
        }
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET || 'dev_secret_change_me', { expiresIn: '7d' });
        
        // Update streak on login
        const currentStreak = await updateStreakOnLogin(user._id);
        
        return res.json({ 
            token, 
            user: { 
                id: user._id, 
                name: user.name, 
                email: user.email, 
                height: user.height, 
                weight: user.weight,
                age: user.age,
                fitnessGoal: user.fitnessGoal,
                totalPoints: user.totalPoints,
                currentStreak: currentStreak
            } 
        });
    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ message: 'Login failed' });
    }
});

// Get current user endpoint
router.get('/me', async (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_change_me');
        const user = await User.findById(decoded.id);
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        return res.json({ 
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
    } catch (err) {
        console.error('Get user error:', err);
        return res.status(401).json({ message: 'Invalid token' });
    }
});

// Update user profile
router.put('/profile', async (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_change_me');
        const { name, height, weight, age } = req.body;
        
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (height !== undefined) updateData.height = height;
        if (weight !== undefined) updateData.weight = weight;
        if (age !== undefined) updateData.age = age;
        
        const updatedUser = await User.findByIdAndUpdate(
            decoded.id, 
            updateData, 
            { new: true }
        );
        
        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        return res.json({ 
            user: { 
                id: updatedUser._id, 
                name: updatedUser.name, 
                email: updatedUser.email, 
                height: updatedUser.height, 
                weight: updatedUser.weight,
                age: updatedUser.age,
                fitnessGoal: updatedUser.fitnessGoal,
                totalPoints: updatedUser.totalPoints,
                currentStreak: updatedUser.currentStreak
            } 
        });
    } catch (err) {
        console.error('Update profile error:', err);
        return res.status(500).json({ message: 'Failed to update profile' });
    }
});

// Update fitness goal
router.put('/fitness-goal', async (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_change_me');
        const { fitnessGoal } = req.body;
        
        if (!fitnessGoal || !fitnessGoal.goal || !fitnessGoal.title || !fitnessGoal.calorieTarget) {
            return res.status(400).json({ message: 'fitnessGoal with goal, title, and calorieTarget required' });
        }
        
        const updatedUser = await User.findByIdAndUpdate(
            decoded.id, 
            { fitnessGoal }, 
            { new: true }
        );
        
        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        return res.json({ 
            user: { 
                id: updatedUser._id, 
                name: updatedUser.name, 
                email: updatedUser.email, 
                height: updatedUser.height, 
                weight: updatedUser.weight,
                age: updatedUser.age,
                fitnessGoal: updatedUser.fitnessGoal,
                totalPoints: updatedUser.totalPoints,
                currentStreak: updatedUser.currentStreak
            } 
        });
    } catch (err) {
        console.error('Update fitness goal error:', err);
        return res.status(500).json({ message: 'Failed to update fitness goal' });
    }
});

module.exports = router;


