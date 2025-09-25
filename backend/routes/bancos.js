const express = require('express');
const { body, validationResult } = require('express-validator');
const Banco = require('../models/Banco');
const auth = require('../middleware/auth');

const router = express.Router();

// Listar bancos
router.get('/', auth, async (req, res) => {
  try {
    const bancos = await Banco.find({ usuario: req.userId }).sort({ descricao: 1 });
    res.json(bancos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar bancos' });
  }
});

// Criar banco
router.post('/', auth, [
  body('descricao').notEmpty().withMessage('Descrição é obrigatória')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const banco = new Banco({
      descricao: req.body.descricao,
      usuario: req.userId
    });

    await banco.save();
    res.status(201).json(banco);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Banco já existe' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erro ao criar banco' });
  }
});

// Atualizar banco
router.put('/:id', auth, [
  body('descricao').notEmpty().withMessage('Descrição é obrigatória')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const banco = await Banco.findOneAndUpdate(
      { _id: req.params.id, usuario: req.userId },
      { descricao: req.body.descricao },
      { new: true }
    );

    if (!banco) {
      return res.status(404).json({ message: 'Banco não encontrado' });
    }

    res.json(banco);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Banco já existe' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erro ao atualizar banco' });
  }
});

// Excluir banco
router.delete('/:id', auth, async (req, res) => {
  try {
    const banco = await Banco.findOneAndDelete({
      _id: req.params.id,
      usuario: req.userId
    });

    if (!banco) {
      return res.status(404).json({ message: 'Banco não encontrado' });
    }

    res.json({ message: 'Banco excluído com sucesso' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao excluir banco' });
  }
});

module.exports = router;