const mongoose = require('mongoose');

const dailyTaskSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD format
    taskId: { type: String, required: true }, // e.g., 'water_intake', 'log_food', etc.
    title: { type: String, required: true },
    category: { type: String, required: true }, // nutrition, exercise, hydration, lifestyle
    points: { type: Number, required: true },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null }
}, { timestamps: true });

// Ensure one document per user per date per task
dailyTaskSchema.index({ userId: 1, date: 1, taskId: 1 }, { unique: true });

module.exports = mongoose.model('DailyTask', dailyTaskSchema);
















