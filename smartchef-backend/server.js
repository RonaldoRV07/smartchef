const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/database');

// --- IMPORTAR TODAS LAS RUTAS ---
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/IARoutes');
const communityRoutes = require('./routes/ComunidadRoutes');
const userRoutes = require('./routes/UserRoutes');
const twoFactorRoutes = require('./routes/twoFactorRoutes');
const notificacionRoutes = require('./routes/NotificacionRoutes'); // Ruta de notificaciones

// Rutas de Recetas (Separadas para evitar conflictos 404)
const recetasRoutes = require('./routes/RecetasRoutes');      // Buscador normal de recetas
const recetasIARoutes = require('./routes/RecetasIARoutes');  // Generador y guardado de IA

// --- Conectar a la Base de Datos ---
connectDB();

const app = express();

// --- Middlewares ---
app.use(cors());
app.use(express.json());

// --- RUTAS ---
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/users', userRoutes);
app.use('/api/2fa', twoFactorRoutes);
app.use('/api/notifications', notificacionRoutes); // Habilitar notificaciones

app.use('/api/recipes', recetasRoutes);
app.use('/api/recipes-ia', recetasIARoutes);

// --- Ruta Raíz de Prueba ---
app.get('/', (req, res) => {
  res.json({ message: '¡Backend de SmartChef funcionando!' });
});

// --- Iniciar Servidor ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});