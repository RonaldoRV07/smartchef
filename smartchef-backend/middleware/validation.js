const validator = require('validator');

exports.validateRegister = (req, res, next) => {
  const { name, username, email, password } = req.body;

  // 1. Validación de campos requeridos
  if (!name || !username || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Todos los campos son requeridos: nombre completo, nombre de usuario, email y contraseña'
    });
  }

  // 2. Validación de NOMBRE COMPLETO (máximo 100 caracteres)
  if (name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'El nombre completo debe tener al menos 2 caracteres'
    });
  }

  if (name.trim().length > 100) {
    return res.status(400).json({
      success: false,
      message: 'El nombre completo no puede exceder los 100 caracteres'
    });
  }

  // 3. Validación de NOMBRE DE USUARIO (máximo 50 caracteres)
  if (username.trim().length < 3) {
    return res.status(400).json({
      success: false,
      message: 'El nombre de usuario debe tener al menos 3 caracteres'
    });
  }

  if (username.trim().length > 50) {
    return res.status(400).json({
      success: false,
      message: 'El nombre de usuario no puede exceder los 50 caracteres'
    });
  }

  // Validar que el username solo contenga caracteres permitidos
  const usernameRegex = /^[a-zA-Z0-9_]+$/;
  if (!usernameRegex.test(username)) {
    return res.status(400).json({
      success: false,
      message: 'El nombre de usuario solo puede contener letras, números y guiones bajos'
    });
  }

  // 4. Validación de EMAIL (debe contener "@" y ser formato válido)
  if (!validator.isEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'El formato del email no es válido'
    });
  }

  // 5. Validación de CONTRASEÑA (8-20 caracteres con requisitos)
  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'La contraseña debe tener al menos 8 caracteres'
    });
  }

  if (password.length > 20) {
    return res.status(400).json({
      success: false,
      message: 'La contraseña no puede exceder los 20 caracteres'
    });
  }

  // Validar fortaleza de contraseña
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({
      success: false,
      message: 'La contraseña debe contener al menos: una mayúscula, una minúscula, un número y un carácter especial (@$!%*?&)'
    });
  }

  // 6. Sanitización de datos
  req.body.name = validator.escape(name.trim());
  req.body.username = validator.escape(username.trim());
  req.body.email = validator.normalizeEmail(email);

  next();
};

exports.validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email y contraseña son requeridos'
    });
  }

  // Validación de email en login
  if (!validator.isEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'El formato del email no es válido'
    });
  }

  // Sanitización
  req.body.email = validator.normalizeEmail(email);

  next();
};