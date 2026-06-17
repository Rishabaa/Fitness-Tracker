const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    height: { type: Number, default: null },
    weight: { type: Number, default: null },
    age: { type: Number, default: null },
    fitnessGoal: {
        goal: { type: String, enum: ['gain_muscle', 'lose_weight', 'maintain_fitness'], default: null },
        title: { type: String, default: null },
        calorieTarget: { type: Number, default: null }
    },
    totalPoints: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    lastLoginDate: { type: String, default: null }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);


