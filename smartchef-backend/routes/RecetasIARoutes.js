const express = require('express');
const router = express.Router();
const { saveRecipe, getMyRecipes, deleteRecipe } = require('../controllers/RecetasIAController');
const { protect } = require('../middleware/authMiddleware');

// Rutas protegidas
router.post('/save', protect, saveRecipe);
router.get('/my-recipes', protect, getMyRecipes);
router.delete('/:id', protect, deleteRecipe);

module.exports = router;