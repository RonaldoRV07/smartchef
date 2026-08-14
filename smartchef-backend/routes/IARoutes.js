const express = require('express');
const router = express.Router();
const { generateRecipe } = require('../controllers/IAController');
const { protect } = require('../middleware/authMiddleware');

// --- RUTA PROTEGIDA ---
router.post('/generate-recipe', protect, generateRecipe);

module.exports = router;