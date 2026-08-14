const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require("dotenv");
const User = require('../models/User'); // 1. Importar el modelo de Usuario

dotenv.config();

console.log("🔑 Clave Gemini detectada:", process.env.GEMINI_API_KEY ? "Cargada ✅" : "No encontrada ❌");
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 2. Modificar la función para que sea asíncrona y reciba el usuario
const generateRecipe = async (req, res) => {
  try {
    const { ingredients } = req.body;

    // Validar entrada
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Se requiere una lista de ingredientes."
      });
    }

    // 3. Obtener preferencias del usuario (si está logueado)
    let userPreferences = '';
    if (req.user && req.user._id) {
        const user = await User.findById(req.user._id);
        if (user) {
            const preferences = [];

            // Función auxiliar para convertir a array si es necesario
            const ensureArray = (data) => {
                if (typeof data === 'string' && data.length > 0) return data.split(',').map(item => item.trim());
                if (Array.isArray(data)) return data;
                return [];
            };

            const alergiasArray = ensureArray(user.alergias);
            const restriccionesArray = ensureArray(user.restricciones);
            const gustosArray = ensureArray(user.gustos);

            if (alergiasArray.length > 0) preferences.push(`el usuario tiene alergia a: ${alergiasArray.join(', ')}`);
            if (restriccionesArray.length > 0) preferences.push(`el usuario tiene estas restricciones dietéticas: ${restriccionesArray.join(', ')}`);
            if (gustosArray.length > 0) preferences.push(`al usuario le gusta: ${gustosArray.join(', ')}`);
            if (user.experiencia) preferences.push(`el nivel de experiencia en la cocina del usuario es: ${user.experiencia}`);
            
            if (preferences.length > 0) {
                userPreferences = `\n\nCONSIDERACIONES ADICIONALES SOBRE EL USUARIO (MUY IMPORTANTE):\n- ${preferences.join('\n- ')}\nAdapta la receta estrictamente a estas consideraciones. Por ejemplo, si el usuario es alérgico a 'nueces' o tiene una restricción 'vegetariana', NO debes incluir nueces ni carnes en la receta bajo ninguna circunstancia.`;
            }
        }
    }

    const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash",
    generationConfig: {
        responseMimeType: "application/json" // Esto indica que quieres JSON
    }
});

    // 4. Actualizar el prompt para incluir las preferencias
    const prompt = `
      Actúa como un chef experto llamado "SmartChef".
      Crea una receta deliciosa usando principalmente estos ingredientes: ${ingredients.join(", ")}.
      Puedes asumir ingredientes básicos de despensa (sal, aceite, especias, agua).
      ${userPreferences}
      
      INSTRUCCIONES DE ESTILO IMPORTANTE:
      1. TÍTULO: Debe ser atractivo y sonar rico, pero MANTENLO CONCISO (máximo 5 a 7 palabras).
      2. LENGUAJE: Usa un vocabulario común, cotidiano y fácil de entender. Evita palabras extrañas, rebuscadas, poéticas en exceso o tecnicismos complejos.
      
      Ejemplo de buen título: "Pollo Dorado al Limón con Papas Rústicas".
      Ejemplo de mal título (muy largo/raro): "Sinfonía de Ave con Tubérculos en Lecho Cítrico".

      Responde ÚNICAMENTE con este esquema JSON:
      {
        "nombre": "String (Título corto, atractivo y sencillo)",
        "descripcion": "String (Breve y apetitosa)",
        "ingredientes": ["String", "String"],
        "instrucciones": ["String", "String"]
      }
    `;

    // Llamar al modelo
    const result = await model.generateContent(prompt);

    // --- VERIFICACIÓN DE SEGURIDAD ---
    // Si la respuesta fue bloqueada, result.response será undefined.
    if (!result.response) {
      console.error("❌ Respuesta de Gemini bloqueada. Razón probable: Seguridad.");
      console.log("Detalles del bloqueo:", JSON.stringify(result, null, 2));
      return res.status(500).json({ success: false, message: "La IA no pudo generar una respuesta debido a filtros de seguridad. Intenta con otros ingredientes." });
    }

    const text = result.response.text();
    
    let recipe;
    try {
      recipe = JSON.parse(text);
    } catch (parseError) {
      console.error("⚠️ Error al parsear JSON de Gemini:", parseError);
      try {
          const cleaned = text.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
          recipe = JSON.parse(cleaned);
      } catch (backupError) {
          return res.status(500).json({
            success: false,
            message: "La IA generó una respuesta con formato inválido. Intenta de nuevo."
          });
      }
    }

    // Enviar resultado al frontend
    res.status(200).json({ success: true, recipe });

  } catch (error) {
    console.error("❌ Error generando la receta con IA:", error);
    res.status(500).json({
      success: false,
      message: "Error interno al comunicarse con el servicio de IA."
    });
  }
};

module.exports = { generateRecipe };