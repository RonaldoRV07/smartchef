const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      // Decodifica el token con la clave secreta
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Usa el campo correcto según cómo se firmó el token
      const userId = decoded.id || decoded._id || decoded.userId;

      if (!userId) {
        return res
          .status(401)
          .json({ success: false, message: "Token no contiene ID de usuario válido" });
      }

      // Busca el usuario y excluye la contraseña
      const user = await User.findById(userId).select("-password");

      if (!user) {
        return res
          .status(401)
          .json({ success: false, message: "Usuario no encontrado" });
      }

      // Adjunta el usuario al request
      req.user = user;

      next();
    } catch (error) {
      console.error("⚠️ Error al verificar token:", error.message);
      return res
        .status(401)
        .json({ success: false, message: "No autorizado, token inválido" });
    }
  } else {
    // Si no se envió token
    return res
      .status(401)
      .json({ success: false, message: "No autorizado, no hay token" });
  }
};