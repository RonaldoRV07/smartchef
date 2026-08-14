const express = require('express');
const router = express.Router();
const { updateProfile, getProfile } = require('../controllers/UserController');
const { toggle2FA } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const multer = require('multer');

// --- CLOUDINARY ---
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// 1. Configurar credenciales
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// 2. Configurar el almacenamiento en la nube
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'smartchef_profiles',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
        // transformation: [{ width: 500, height: 500, crop: 'limit' }] // Opcional: Redimensionar auto
    },
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

console.log("✅ Cargando rutas de usuario (Cloudinary activo)...");

// Rutas
router.get('/profile', protect, getProfile);
router.put('/profile', protect, upload.single('profileImage'), updateProfile);
router.post('/profile/toggle-2fa', protect, toggle2FA);

module.exports = router;