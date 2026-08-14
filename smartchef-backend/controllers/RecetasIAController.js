const Receta = require('../models/RecetaIA'); 

// Guardar receta
exports.saveRecipe = async (req, res) => {
    try {
        const { nombre, descripcion, ingredientes, instrucciones } = req.body;

        const newRecipe = await Receta.create({
            user: req.user._id,
            nombre,
            descripcion,
            ingredientes,
            instrucciones
        });

        res.status(201).json({
            success: true,
            data: newRecipe,
            message: "Receta guardada exitosamente"
        });
    } catch (error) {
        console.error("Error al guardar receta:", error);
        res.status(500).json({ success: false, message: "Error al guardar la receta" });
    }
};

// Obtener mis recetas
exports.getMyRecipes = async (req, res) => {
    try {
        // Verificamos token
        if (!req.user || !req.user._id) {
             console.error("Error: Usuario no identificado en el controlador");
             return res.status(401).json({ success: false, message: "No autorizado" });
        }

        const recipes = await Receta.find({ user: req.user._id }).sort({ fechaCreacion: -1 });
        
        res.json({
            success: true,
            data: recipes
        });
    } catch (error) {
        console.error("Error CRÍTICO en getMyRecipes:", error);
        res.status(500).json({ success: false, message: "Error interno al cargar recetas" });
    }
};

// Eliminar receta
exports.deleteRecipe = async (req, res) => {
    try {
        const recipeId = req.params.id;
        const userId = req.user._id;

        const recipe = await Receta.findById(recipeId);

        if (!recipe) {
            return res.status(404).json({ success: false, message: "Receta no encontrada" });
        }

        if (recipe.user.toString() !== userId.toString()) {
            return res.status(401).json({ success: false, message: "No autorizado" });
        }

        await recipe.deleteOne();
        res.json({ success: true, message: "Receta eliminada" });
    } catch (error) {
        console.error("Error al eliminar:", error);
        res.status(500).json({ success: false, message: "Error al eliminar" });
    }
};