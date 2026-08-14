const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    prepTime: { type: Number, required: true },
    difficulty: { type: String, required: true },
    calories: { type: Number, required: true },
    category: { type: String, required: true },
    ingredients: [{ name: String, quantity: String }],
    instructions: [{ type: String }],
    imageUrl: { type: String, required: true }
}, { timestamps: true });

recipeSchema.index({
    title: 'text',
    description: 'text',
    category: 'text'
});

module.exports = mongoose.model('Recipe', recipeSchema);