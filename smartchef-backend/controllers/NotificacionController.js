const Notificacion = require('../models/Notificacion');

// Obtener mis notificaciones
exports.getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notificacion.find({ recipient: req.user._id })
            .sort({ createdAt: -1 })
            .populate('sender', 'username profileImage')
            .limit(20);

        res.json({ success: true, data: notifications });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al cargar notificaciones" });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        await Notificacion.updateMany(
            { recipient: req.user._id, read: false },
            { $set: { read: true } }
        );
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false });
    }
};