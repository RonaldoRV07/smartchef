const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  setup2FA,
  verify2FA,
  verifyLogin2FA,
  disable2FA,
  get2FAStatus
} = require('../controllers/twoFactorController');

// Rutas protegidas (requieren autenticación)
router.get('/status', protect, get2FAStatus);
router.post('/setup', protect, setup2FA);
router.post('/verify', protect, verify2FA);
router.post('/disable', protect, disable2FA);

// Ruta pública para login con 2FA
router.post('/verify-login', verifyLogin2FA);

module.exports = router;