const mongoose = require('mongoose');

const notificacionSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['like', 'comment'],
        required: true
    },
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ComunidadPost'
    },
    read: { // Si ya la vio
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Notificacion', notificacionSchema);