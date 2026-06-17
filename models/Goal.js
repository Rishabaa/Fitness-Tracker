const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    target: { type: Number, required: true },
    dueDate: { type: String, default: null },
    progress: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Goal', goalSchema);


