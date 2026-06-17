const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    achievementId: { type: String, required: true }, // e.g., 'first_100', 'streak_7', etc.
    title: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, required: true }, // emoji or icon
    type: { type: String, enum: ['points', 'streak', 'nutrition', 'workout', 'milestone'], required: true },
    earnedAt: { type: Date, default: Date.now },
    points: { type: Number, default: 0 } // Bonus points for earning this achievement
}, { timestamps: true });

// Ensure one achievement per user per achievementId
achievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true });

module.exports = mongoose.model('Achievement', achievementSchema);
















