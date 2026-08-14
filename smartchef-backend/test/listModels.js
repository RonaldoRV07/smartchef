import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  try {
    const response = await genAI.client.listModels();
    console.log("📦 Modelos disponibles:");
    console.log(response);
  } catch (error) {
    console.error("❌ Error listando modelos:", error);
  }
}

listModels();