const mongoose = require('mongoose');

const categoriaSchema = new mongoose.Schema({
  descricao: {
    type: String,
    required: true,
    trim: true
  },
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dataCriacao: {
    type: Date,
    default: Date.now
  }
});

// Índice composto para garantir que um usuário não tenha categorias duplicadas
categoriaSchema.index({ descricao: 1, usuario: 1 }, { unique: true });

module.exports = mongoose.model('Categoria', categoriaSchema);