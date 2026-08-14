const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User'); 


const ComunidadPost = require('./models/ComunidadPost'); 

// Apuntamos directamente a la carpeta config en la raíz
const connectDB = require('./config/database'); 

dotenv.config();
connectDB();

const seedData = async () => {
    try {
        // 1. Borrar datos antiguos
        // Asegúrate de usar el modelo que importaste arriba
        await ComunidadPost.deleteMany({});
        console.log('🧹 Colección de comunidad limpiada.');

        // 2. Obtener un usuario existente para asignar los posts
        const user = await User.findOne();
        
        if (!user) {
            console.log('⚠️ No se encontraron usuarios. Regístrate en la app primero.');
            process.exit();
        }

        console.log(`👤 Creando posts para el usuario: ${user.name}`);

        // 3. Datos de ejemplo
        const posts = [
            {
                user: user._id,
                content: "¡Acabo de preparar el Lomo Saltado que me sugirió la IA! Quedó increíble 🔥 #SmartChef #ComidaPeruana",
                likes: 15,
                commentsCount: 3,
                tags: ["lomo", "peru", "ia"]
            },
            {
                user: user._id,
                content: "¿Alguien tiene tips para que el arroz con leche quede más cremoso? 🤔",
                likes: 4,
                commentsCount: 8,
                tags: ["postres", "duda", "arrozconleche"]
            },
            {
                user: user._id,
                content: "Hoy toca dieta... ensalada de pollo generada por SmartChef. ¡Sorprendentemente rica! 🥗",
                likes: 22,
                commentsCount: 0,
                tags: ["saludable", "dieta", "pollo"]
            }
        ];

        // 4. Insertar los posts
        await ComunidadPost.insertMany(posts);
        console.log('✅ Publicaciones de comunidad insertadas correctamente.');

        process.exit();
    } catch (error) {
        console.error('❌ Error al insertar datos:', error);
        process.exit(1);
    }
};

seedData();