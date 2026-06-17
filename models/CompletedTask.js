const mongoose = require('mongoose');

const completedTaskSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    taskId: { type: String, required: true }, // Original task ID from DailyTask
    title: { type: String, required: true },
    category: { type: String, required: true }, // nutrition, exercise, hydration, lifestyle
    points: { type: Number, required: true },
    completedDate: { type: String, required: true }, // YYYY-MM-DD format
    completedAt: { type: Date, required: true },
    notes: { type: String, default: '' },
    // Reference to the original daily task
    originalTaskId: { type: mongoose.Schema.Types.ObjectId, ref: 'DailyTask' }
}, { timestamps: true });

// Index for efficient querying
completedTaskSchema.index({ userId: 1, completedDate: -1 });
completedTaskSchema.index({ userId: 1, category: 1 });

module.exports = mongoose.model('CompletedTask', completedTaskSchema);
