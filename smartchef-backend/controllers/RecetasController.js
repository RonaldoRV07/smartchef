const Recipe = require('../models/Recetas'); 

exports.searchRecipes = async (req, res) => {
    try {
        const { search, category, maxTime, difficulty, maxCalories, page = 1, limit = 10 } = req.query;

        // Construir query
        let query = {};

        // Búsqueda por texto
        if (search) {
            query.$text = { $search: search };
        }

        // Filtros adicionales
        if (category) {
            query.category = category;
        }
        if (difficulty) {
            query.difficulty = difficulty;
        }
        if (maxTime) {
            query.prepTime = { $lte: parseInt(maxTime) };
        }
        if (maxCalories) {
            query.calories = { $lte: parseInt(maxCalories) };
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        const recipes = await Recipe.find(query)
            .skip(skip)
            .limit(parseInt(limit));
            
        const totalRecipes = await Recipe.countDocuments(query);

        res.status(200).json({
            success: true,
            count: totalRecipes,
            totalPages: Math.ceil(totalRecipes / parseInt(limit)),
            currentPage: parseInt(page),
            data: recipes
        });

    } catch (error) {
        console.error("Error al buscar recetas:", error);
        res.status(500).json({ success: false, message: "Error en el servidor al buscar recetas" });
    }
};

// Controlador para obtener todas las recetas
exports.getAllRecipes = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const recipes = await Recipe.find()
            .skip(skip)
            .limit(parseInt(limit));
            
        const totalRecipes = await Recipe.countDocuments();

        res.status(200).json({ 
            success: true, 
            count: totalRecipes,
            totalPages: Math.ceil(totalRecipes / parseInt(limit)),
            currentPage: parseInt(page),
            data: recipes 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error al obtener recetas" });
    }
};

exports.getRecipeById = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) {
            return res.status(404).json({ success: false, message: "Receta no encontrada" });
        }
        res.status(200).json({ success: true, data: recipe });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error al obtener la receta" });
    }
};