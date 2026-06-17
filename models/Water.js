const mongoose = require('mongoose');

const waterSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD format
    glasses: { type: Number, default: 0 },
    goal: { type: Number, default: 8 },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

// Ensure one document per user per date
waterSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Water', waterSchema);
















