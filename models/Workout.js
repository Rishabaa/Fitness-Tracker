const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    type: { type: String, required: true },
    durationMins: { type: Number, required: true },
    notes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Workout', workoutSchema);


