import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function generateRecipe() {
  try {
    console.log("🔍 Probando generación de recetas con Gemini 2.5 Flash...");

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Prompt para generar receta en JSON
    const prompt = `
      Eres un asistente culinario experto.
      Crea una receta breve usando ingredientes: tomate, pollo y arroz.
      Devuelve únicamente JSON válido con esta estructura:
      {
        "nombre": "...",
        "descripcion": "...",
        "ingredientes": ["..."],
        "instrucciones": ["..."]
      }
    `;

    const result = await model.generateContent(prompt);

    const text = result.response.text();

    console.log("\n📦 Respuesta cruda de Gemini:");
    console.log(text);

    // Limpiar y parsear JSON
    const cleaned = text.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
    const recipe = JSON.parse(cleaned);

    console.log("\n🍽️ Receta generada:");
    console.log(recipe);

  } catch (error) {
    console.error("\n❌ Error generando la receta con Gemini:", error);
  }
}

generateRecipe();