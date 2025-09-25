const mongoose = require('mongoose');

const receitaSchema = new mongoose.Schema({
  data: {
    type: Date,
    required: true
  },
  descricao: {
    type: String,
    required: true,
    trim: true
  },
  categoria: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Categoria',
    required: true
  },
  valor: {
    type: Number,
    required: true,
    min: 0
  },
  recebido: {
    type: Boolean,
    default: false
  },
  banco: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Banco',
    required: true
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

// Índices para otimizar consultas
receitaSchema.index({ usuario: 1, data: -1 });
receitaSchema.index({ usuario: 1, categoria: 1 });
receitaSchema.index({ usuario: 1, banco: 1 });

module.exports = mongoose.model('Receita', receitaSchema);