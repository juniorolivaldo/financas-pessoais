const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Categoria = require('../models/Categoria');
const Banco = require('../models/Banco');

const router = express.Router();

// Cadastro de usuário
router.post('/register', [
  body('usuario').isLength({ min: 3 }).withMessage('Usuário deve ter pelo menos 3 caracteres'),
  body('senha').isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { usuario, senha } = req.body;

    // Verificar se usuário já existe
    const existeUsuario = await User.findOne({ usuario });
    if (existeUsuario) {
      return res.status(400).json({ message: 'Usuário já existe' });
    }

    // Criar usuário
    const novoUsuario = new User({ usuario, senha });
    await novoUsuario.save();

    // Criar categorias padrão
    const categoriasPadrao = [
      'Salário', 'Alimentação', 'Transporte', 'Lazer', 'Saúde', 'Educação', 'Casa', 'Outros'
    ];
    
    for (const desc of categoriasPadrao) {
      const categoria = new Categoria({
        descricao: desc,
        usuario: novoUsuario._id
      });
      await categoria.save();
    }

    // Criar bancos padrão
    const bancosPadrao = [
      'Conta Corrente', 'Poupança', 'Carteira', 'Cartão de Crédito'
    ];
    
    for (const desc of bancosPadrao) {
      const banco = new Banco({
        descricao: desc,
        usuario: novoUsuario._id
      });
      await banco.save();
    }

    res.status(201).json({ message: 'Usuário criado com sucesso' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Login
router.post('/login', [
  body('usuario').notEmpty().withMessage('Usuário é obrigatório'),
  body('senha').notEmpty().withMessage('Senha é obrigatória')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { usuario, senha } = req.body;

    // Verificar se usuário existe
    const user = await User.findOne({ usuario });
    if (!user) {
      return res.status(400).json({ message: 'Credenciais inválidas' });
    }

    // Verificar senha
    const senhaCorreta = await user.compararSenha(senha);
    if (!senhaCorreta) {
      return res.status(400).json({ message: 'Credenciais inválidas' });
    }

    // Gerar token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'sua_chave_secreta_aqui',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        usuario: user.usuario
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

module.exports = router;