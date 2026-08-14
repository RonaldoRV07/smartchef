const express = require('express');
const router = express.Router();
const { register, login, verify2FA, authLimiter } = require('../controllers/authController');

console.log("✅ Cargando rutas de autenticación...");

router.post('/register', register);
router.post('/login', authLimiter, login);
router.post('/verify-2fa', verify2FA);

module.exports = router;