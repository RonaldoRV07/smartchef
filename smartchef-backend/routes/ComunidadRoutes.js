const express = require('express');
const router = express.Router();
const { 
    getFeedPosts, 
    getUserActivity, 
    createPost, 
    deletePost, 
    editPost,
    toggleLike, 
    addComment, 
    getTrendingTags,
    deleteComment, 
    editComment,
    getFeaturedPosts 
} = require('../controllers/ComunidadController');

const { protect } = require('../middleware/authMiddleware');

// --- CONFIGURACIÓN CLOUDINARY
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Configurar Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'smartchef_community',
        allowed_formats: ['jpg', 'png', 'jpeg'],
        // Opcional: Redimensionar en el servidor si es gigante
        // transformation: [{ width: 1200, crop: "limit" }] 
    },
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 300 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png' || file.mimetype === 'image/jpg') {
            cb(null, true);
        } else {
            cb(new Error('Formato no válido. Solo JPG y PNG.'), false);
        }
    }
});

// --- RUTAS GET ---
router.get('/feed', getFeedPosts); 
router.get('/my-activity', protect, getUserActivity);
router.get('/trending', getTrendingTags); 
router.get('/featured', getFeaturedPosts);

// --- RUTAS POSTS ---
router.post('/post', protect, upload.single('image'), createPost);
router.delete('/post/:id', protect, deletePost);
router.put('/post/:id', protect, editPost);

// --- RUTAS INTERACCIÓN ---
router.put('/post/:id/like', protect, toggleLike);
router.post('/post/:id/comment', protect, addComment);

// --- RUTAS GESTIÓN DE COMENTARIOS ---
router.delete('/post/:id/comment/:commentId', protect, deleteComment);
router.put('/post/:id/comment/:commentId', protect, editComment);

module.exports = router;