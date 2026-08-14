const express = require('express');
const router = express.Router();
const { 
    searchRecipes, 
    getAllRecipes, 
    getRecipeById 
} = require('../controllers/RecetasController');

// Ruta para búsqueda
router.get('/search', searchRecipes);

// Ruta para obtener todas las recetas
router.get('/', getAllRecipes);

// Ruta para obtener receta por ID
router.get('/:id', getRecipeById);

module.exports = router;