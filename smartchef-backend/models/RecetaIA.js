const mongoose = require('mongoose');

const recetaSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    nombre: {
        type: String,
        required: true
    },
    descripcion: {
        type: String
    },
    ingredientes: [{
        type: String
    }],
    instrucciones: [{
        type: String
    }],
    fechaCreacion: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('RecetaIA', recetaSchema, 'recetasIA');