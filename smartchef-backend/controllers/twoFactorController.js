const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const User = require('../models/User');
const crypto = require('crypto');

// Configurar 2FA para un usuario
exports.setup2FA = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Si ya tiene 2FA habilitado
    if (user.twoFactorAuth.isEnabled) {
      return res.status(400).json({
        success: false,
        message: 'La autenticación de doble factor ya está habilitada'
      });
    }

    // Generar secret único para el usuario
    const secret = speakeasy.generateSecret({
      name: `SmartChef (${user.email})`,
      issuer: 'SmartChef',
      length: 32
    });

    // Generar códigos de respaldo
    const backupCodes = [];
    for (let i = 0; i < 10; i++) {
      backupCodes.push({
        code: crypto.randomBytes(4).toString('hex').toUpperCase(),
        used: false
      });
    }

    // Actualizar usuario con el secret temporal (sin habilitar aún)
    user.twoFactorAuth.secret = secret.base32;
    user.twoFactorAuth.backupCodes = backupCodes;
    await user.save();

    // Generar QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

    res.json({
      success: true,
      message: '2FA configurado. Escanea el código QR y verifica con tu app autenticadora.',
      data: {
        qrCode: qrCodeUrl,
        secret: secret.base32,
        backupCodes: backupCodes.map(bc => bc.code)
      }
    });

  } catch (error) {
    console.error('Error configurando 2FA:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al configurar 2FA'
    });
  }
};

// Verificar y habilitar 2FA
exports.verify2FA = async (req, res) => {
  try {
    const { token } = req.body;
    const userId = req.user.id;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token de verificación requerido'
      });
    }

    const user = await User.findById(userId);
    if (!user || !user.twoFactorAuth.secret) {
      return res.status(400).json({
        success: false,
        message: 'No hay configuración 2FA pendiente'
      });
    }

    // Verificar el token TOTP
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorAuth.secret,
      encoding: 'base32',
      token: token,
      window: 2 // Permitir 2 ventanas de tiempo (±60 segundos)
    });

    if (!verified) {
      return res.status(400).json({
        success: false,
        message: 'Código de verificación inválido'
      });
    }

    // Habilitar 2FA
    user.twoFactorAuth.isEnabled = true;
    await user.save();

    res.json({
      success: true,
      message: 'Autenticación de doble factor habilitada exitosamente'
    });

  } catch (error) {
    console.error('Error verificando 2FA:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al verificar 2FA'
    });
  }
};

// Verificar código 2FA durante el login
exports.verifyLogin2FA = async (req, res) => {
  try {
    const { email, password, token } = req.body;

    if (!email || !password || !token) {
      return res.status(400).json({
        success: false,
        message: 'Email, contraseña y código 2FA son requeridos'
      });
    }

    // Buscar usuario
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar que 2FA esté habilitado
    if (!user.twoFactorAuth.isEnabled) {
      return res.status(400).json({
        success: false,
        message: '2FA no está habilitado para este usuario'
      });
    }

    // Verificar código TOTP o código de respaldo
    let verified = false;

    // Intentar verificación con TOTP
    verified = speakeasy.totp.verify({
      secret: user.twoFactorAuth.secret,
      encoding: 'base32',
      token: token,
      window: 2
    });

    // Si TOTP falla, verificar códigos de respaldo
    if (!verified) {
      const backupCode = user.twoFactorAuth.backupCodes.find(
        bc => bc.code === token.toUpperCase() && !bc.used
      );

      if (backupCode) {
        verified = true;
        backupCode.used = true;
        await user.save();
      }
    }

    if (!verified) {
      return res.status(400).json({
        success: false,
        message: 'Código de verificación inválido'
      });
    }

    // Generar token JWT
    const jwt = require('jsonwebtoken');
    const jwtToken = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      message: 'Login exitoso con 2FA',
      token: jwtToken,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        twoFactorEnabled: user.twoFactorAuth.isEnabled
      }
    });

  } catch (error) {
    console.error('Error en login 2FA:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al verificar login 2FA'
    });
  }
};

// Deshabilitar 2FA
exports.disable2FA = async (req, res) => {
  try {
    const { password, token } = req.body;
    const userId = req.user.id;

    if (!password || !token) {
      return res.status(400).json({
        success: false,
        message: 'Contraseña y código 2FA son requeridos'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Verificar contraseña
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Contraseña incorrecta'
      });
    }

    // Verificar código 2FA
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorAuth.secret,
      encoding: 'base32',
      token: token,
      window: 2
    });

    if (!verified) {
      return res.status(400).json({
        success: false,
        message: 'Código de verificación inválido'
      });
    }

    // Deshabilitar 2FA
    user.twoFactorAuth.isEnabled = false;
    user.twoFactorAuth.secret = null;
    user.twoFactorAuth.backupCodes = [];
    await user.save();

    res.json({
      success: true,
      message: 'Autenticación de doble factor deshabilitada'
    });

  } catch (error) {
    console.error('Error deshabilitando 2FA:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al deshabilitar 2FA'
    });
  }
};

// Obtener estado de 2FA del usuario
exports.get2FAStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('twoFactorAuth.isEnabled');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: {
        isEnabled: user.twoFactorAuth.isEnabled,
        backupCodesRemaining: user.twoFactorAuth.backupCodes.filter(bc => !bc.used).length
      }
    });

  } catch (error) {
    console.error('Error obteniendo estado 2FA:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al obtener estado 2FA'
    });
  }
};