const express = require('express');
const { body, validationResult } = require('express-validator');
const Categoria = require('../models/Categoria');
const auth = require('../middleware/auth');

const router = express.Router();

// Listar categorias
router.get('/', auth, async (req, res) => {
  try {
    const categorias = await Categoria.find({ usuario: req.userId }).sort({ descricao: 1 });
    res.json(categorias);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar categorias' });
  }
});

// Criar categoria
router.post('/', auth, [
  body('descricao').notEmpty().withMessage('Descrição é obrigatória')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const categoria = new Categoria({
      descricao: req.body.descricao,
      usuario: req.userId
    });

    await categoria.save();
    res.status(201).json(categoria);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Categoria já existe' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erro ao criar categoria' });
  }
});

// Atualizar categoria
router.put('/:id', auth, [
  body('descricao').notEmpty().withMessage('Descrição é obrigatória')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const categoria = await Categoria.findOneAndUpdate(
      { _id: req.params.id, usuario: req.userId },
      { descricao: req.body.descricao },
      { new: true }
    );

    if (!categoria) {
      return res.status(404).json({ message: 'Categoria não encontrada' });
    }

    res.json(categoria);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Categoria já existe' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erro ao atualizar categoria' });
  }
});

// Excluir categoria
router.delete('/:id', auth, async (req, res) => {
  try {
    const categoria = await Categoria.findOneAndDelete({
      _id: req.params.id,
      usuario: req.userId
    });

    if (!categoria) {
      return res.status(404).json({ message: 'Categoria não encontrada' });
    }

    res.json({ message: 'Categoria excluída com sucesso' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao excluir categoria' });
  }
});

module.exports = router;