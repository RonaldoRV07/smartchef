const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre es requerido'],
    trim: true,
    maxlength: [50, 'El nombre no puede exceder los 50 caracteres']
  },
  lastName: {
    type: String,
    required: [true, 'El apellido es requerido'],
    trim: true,
    maxlength: [50, 'El apellido no puede exceder los 50 caracteres']
  },
  username: {
    type: String,
    required: [true, 'El nombre de usuario es requerido'],
    unique: true,
    trim: true,
    minlength: [3, 'El nombre de usuario debe tener al menos 3 caracteres'],
    maxlength: [50, 'El nombre de usuario no puede exceder los 50 caracteres'],
    match: [/^[a-zA-Z0-9_]+$/, 'El nombre de usuario solo puede contener letras, números y guiones bajos']
  },
  email: {
    type: String,
    required: [true, 'El email es requerido'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(email) {
        return validator.isEmail(email);
      },
      message: 'El formato del email no es válido'
    }
  },
  password: {
    type: String,
    required: [true, 'La contraseña es requerida'],
    minlength: [8, 'La contraseña debe tener al menos 8 caracteres'],
    maxlength: [128, 'La contraseña no puede exceder los 128 caracteres'],
    validate: {
      validator: function(password) {
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
        return passwordRegex.test(password);
      },
      message: 'La contraseña debe contener al menos: una mayúscula, una minúscula, un número y un carácter especial (@$!%*?&)'
    }
  },
  nombres: {
    type: String,
    trim: true,
    maxlength: [50, 'Los nombres no pueden exceder los 50 caracteres']
  },
  apellidos: {
    type: String,
    trim: true,
    maxlength: [50, 'Los apellidos no pueden exceder los 50 caracteres']
  },
  gustos: {
    type: String,
    trim: true,
    maxlength: [500, 'Los gustos no pueden exceder los 500 caracteres']
  },
  restricciones: {
    type: String,
    trim: true,
    maxlength: [500, 'Las restricciones no pueden exceder los 500 caracteres']
  },
  alergias: {
    type: String,
    trim: true,
    maxlength: [500, 'Las alergias no pueden exceder los 500 caracteres']
  },
  experiencia: {
    type: String,
    enum: ['basico', 'intermedio', 'avanzado'],
    default: 'basico'
  },
  profileImage: {
    type: String,
    default: null
  },
  // --- CAMPOS PARA 2FA POR EMAIL ---
  twoFactorEnabled: {
    type: Boolean,
    default: false
  },
  twoFactorCode: {
    type: String,
    select: false // No se enviará al cliente por defecto
  },
  twoFactorCodeExpires: {
    type: Date,
    select: false // No se enviará al cliente por defecto
  }
}, {
  timestamps: true
});

userSchema.pre('save', function(next) {
  if (this.isModified('name') && this.name) {
    this.nombres = this.name;
  }
  if (this.isModified('lastName') && this.lastName) {
    this.apellidos = this.lastName;
  }
  
  if (this.isModified('nombres') && this.nombres && !this.name) {
    this.name = this.nombres;
  }
  if (this.isModified('apellidos') && this.apellidos && !this.lastName) {
    this.lastName = this.apellidos;
  }
  
  next();
});

// Encriptar contraseña antes de guardar
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Comparar contraseñas
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.twoFactorCode;
  delete user.twoFactorCodeExpires;
  
  return user;
};

module.exports = mongoose.model('User', userSchema);