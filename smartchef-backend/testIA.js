// testIA.js
import fetch from "node-fetch";

async function login() {
  console.log("🔹 Iniciando sesión...");

  const credentials = {
    email: "gonza054@gmail.com", // 👈 tu usuario registrado en la BD
    password: "123456"           // 👈 tu contraseña correcta
  };

  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials)
  });

  const data = await response.json();

  if (!response.ok || !data.token) {
    console.error("❌ Detalle de la respuesta:", data);
    throw new Error(`Error en login: ${data.message || response.statusText}`);
  }

  console.log("✅ Login exitoso, token recibido.");
  return data.token;
}

async function generateRecipe(token) {
  console.log("🧠 Solicitando receta con IA...");

  const response = await fetch("http://localhost:5000/api/ai/generate-recipe", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}` // 👈 Token real obtenido del login
    },
    body: JSON.stringify({
      ingredients: ["pollo", "espinaca", "ajo", "aceite de oliva"]
    })
  });

  const text = await response.text();

  try {
    const data = JSON.parse(text);
    console.log("📦 Respuesta del endpoint /generate-recipe:");
    console.log(JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("⚠️ La respuesta no fue JSON. Respuesta completa:");
    console.error(text);
  }
}

async function main() {
  try {
    const token = await login(); // 🔐 Obtiene el token JWT real
    await generateRecipe(token); // 🍳 Llama al endpoint de IA con token válido
  } catch (error) {
    console.error("❌ Error durante la prueba:", error.message);
  }
}

main();