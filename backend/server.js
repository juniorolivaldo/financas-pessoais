const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Importar rotas
const authRoutes = require('./routes/auth');
const receitaRoutes = require('./routes/receitas');
const despesaRoutes = require('./routes/despesas');
const categoriaRoutes = require('./routes/categorias');
const bancoRoutes = require('./routes/bancos');
const resumoRoutes = require('./routes/resumo');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Conectar ao MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/financeiro', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('Conectado ao MongoDB');
}).catch(err => {
  console.error('Erro ao conectar ao MongoDB:', err);
});

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/receitas', receitaRoutes);
app.use('/api/despesas', despesaRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/bancos', bancoRoutes);
app.use('/api/resumo', resumoRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Sistema Financeiro API - Backend funcionando!' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});