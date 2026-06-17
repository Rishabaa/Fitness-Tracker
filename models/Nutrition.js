const mongoose = require('mongoose');

const nutritionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    meal: { type: String, required: true },
    mealType: { type: String, default: 'meal' }, // Additional field for frontend compatibility
    food: { type: String, required: true },
    calories: { type: Number, required: true },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    amount: { type: String, default: '' }, // e.g., "1 cup", "2 pieces"
    serving: { type: String, default: '' }, // e.g., "1 cup cooked rice"
    description: { type: String, default: '' }, // e.g., "1 cup cooked rice (158g)"
    notes: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Nutrition', nutritionSchema);
