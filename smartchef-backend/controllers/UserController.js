const User = require('../models/User');

// OBTENER PERFIL
exports.getProfile = async (req, res) => {
    try {
        // El middleware 'protect' nos da el ID del usuario en req.user.id
        const user = await User.findById(req.user.id); 
        if (!user) return res.status(404).json({ success: false, message: 'Usuario no encontrado' });

        // Usamos toJSON() para asegurar que se envíe el objeto limpio
        res.json({ 
            success: true, 
            data: user.toJSON() 
        });
    } catch (error) {
        console.error('Error perfil:', error);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
};

// ACTUALIZAR PERFIL (CLOUDINARY)
exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        
        const { 
            nombres, apellidos, correo, nombreUsuario, 
            gustos, restricciones, alergias, experiencia 
        } = req.body;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        if (req.file) {
            user.profileImage = req.file.path; // URL segura de Cloudinary
        }

        // Actualizar campos de texto
        user.nombres = nombres || user.nombres;
        user.apellidos = apellidos || user.apellidos;
        // Sincronizar
        user.name = nombres || user.name;
        user.lastName = apellidos || user.lastName;
        user.username = nombreUsuario || user.username;
        
        user.gustos = gustos || user.gustos;
        user.restricciones = restricciones || user.restricciones;
        user.alergias = alergias || user.alergias;
        user.experiencia = experiencia || user.experiencia;

        await user.save();

        res.json({
            success: true,
            message: 'Perfil actualizado correctamente',
            ...user.toObject(),
            profileImage: user.profileImage 
        });

    } catch (error) {
        console.error('Error al actualizar perfil:', error);
        res.status(500).json({ message: 'Error del servidor al actualizar perfil' });
    }
};