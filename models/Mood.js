const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    mood: { type: String, required: true },
    energy: { type: Number, min: 1, max: 10, required: true },
    stress: { type: Number, min: 1, max: 10, required: true },
    sleep: { type: Number, min: 1, max: 10, required: true },
    notes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Mood', moodSchema);
