const User = require('../models/User');
const jwt = require('jsonwebtoken');
const emailService = require('../services/emailService');
const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: 'Demasiados intentos, intenta nuevamente en 15 minutos'
  }
});

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

exports.register = async (req, res) => {
  try {
    const { name, lastName, username, email, password } = req.body;

    // Validar campos requeridos
    if (!name || !lastName || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son obligatorios'
      });
    }

    // Verificar si el email ya existe
    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'El correo electrónico ya está registrado'
      });
    }

    // Verificar si el username ya existe
    const existingUsername = await User.findOne({ username: username.toLowerCase() });
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        message: 'El nombre de usuario ya está en uso'
      });
    }

    // Crear usuario
    const user = await User.create({
      name: name.trim(),
      lastName: lastName.trim(),
      username: username.trim().toLowerCase(),
      email: email.toLowerCase(),
      password,
      nombres: name.trim(),
      apellidos: lastName.trim()
    });

    // Generar token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      token,
      user: {
        id: user._id,
        name: user.name,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        nombres: user.name,
        apellidos: user.lastName,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Error en registro:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      const message = field === 'email' 
        ? 'El correo electrónico ya está registrado' 
        : 'El nombre de usuario ya está en uso';
      
      return res.status(400).json({
        success: false,
        message: message
      });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages[0]
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error en el servidor al registrar el usuario'
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Por favor, proporciona email y contraseña'
      });
    }
    
    // Buscar usuario
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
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
    
    // --- LÓGICA 2FA POR EMAIL ---
    if (user.twoFactorEnabled) {
      const code = emailService.generateCode();
      user.twoFactorCode = code;
      user.twoFactorCodeExpires = Date.now() + 10 * 60 * 1000; // 10 minutos
      await user.save({ validateBeforeSave: false });

      await emailService.send2FACode(user.email, code, user.name);

      return res.status(200).json({
        success: true,
        message: 'Se requiere autenticación de doble factor',
        requires2FA: true
      });
    }

    // Generar token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login exitoso',
      token,
      user: {
        id: user._id,
        name: user.name,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        nombres: user.name,
        apellidos: user.lastName,
        createdAt: user.createdAt,
        twoFactorEnabled: user.twoFactorEnabled
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor al iniciar sesión'
    });
  }
};

exports.verify2FA = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ success: false, message: 'Email y código son requeridos' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+twoFactorCode +twoFactorCodeExpires');

    if (!user || user.twoFactorCode !== code || user.twoFactorCodeExpires < Date.now()) {
      return res.status(400).json({ success: false, message: 'Código inválido o expirado' });
    }

    // Limpiar campos 2FA
    user.twoFactorCode = undefined;
    user.twoFactorCodeExpires = undefined;
    await user.save({ validateBeforeSave: false });

    // Generar token y enviar respuesta de login exitoso
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login exitoso',
      token,
      user: user.toJSON() // Usamos toJSON para limpiar campos sensibles
    });

  } catch (error) {
    console.error('Error en verify2FA:', error);
    res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
};

exports.toggle2FA = async (req, res) => {
  try {
    // El ID del usuario viene del middleware 'protect'
    const user = await User.findById(req.user.id);

    user.twoFactorEnabled = !user.twoFactorEnabled;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: `Autenticación de dos factores ${user.twoFactorEnabled ? 'habilitada' : 'deshabilitada'}.`,
      twoFactorEnabled: user.twoFactorEnabled
    });
  } catch (error) {
    console.error('Error en toggle2FA:', error);
    res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
};

exports.authLimiter = authLimiter;