const express = require('express');
const { body, validationResult } = require('express-validator');
const Despesa = require('../models/Despesa');
const auth = require('../middleware/auth');

const router = express.Router();

// Listar despesas
router.get('/', auth, async (req, res) => {
  try {
    const { mes, ano, categoria, banco } = req.query;
    let filtro = { usuario: req.userId };

    // Filtros opcionais
    if (mes && ano) {
      const dataInicio = new Date(ano, mes - 1, 1);
      const dataFim = new Date(ano, mes, 0);
      filtro.data = { $gte: dataInicio, $lte: dataFim };
    } else if (ano) {
      const dataInicio = new Date(ano, 0, 1);
      const dataFim = new Date(ano, 11, 31);
      filtro.data = { $gte: dataInicio, $lte: dataFim };
    }

    if (categoria) filtro.categoria = categoria;
    if (banco) filtro.banco = banco;

    const despesas = await Despesa.find(filtro)
      .populate('categoria', 'descricao')
      .populate('banco', 'descricao')
      .sort({ data: -1 });

    res.json(despesas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar despesas' });
  }
});

// Criar despesa
router.post('/', auth, [
  body('data').isISO8601().withMessage('Data deve estar no formato válido'),
  body('descricao').notEmpty().withMessage('Descrição é obrigatória'),
  body('categoria').isMongoId().withMessage('Categoria inválida'),
  body('valor').isNumeric().withMessage('Valor deve ser numérico'),
  body('banco').isMongoId().withMessage('Banco inválido')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const despesa = new Despesa({
      ...req.body,
      usuario: req.userId
    });

    await despesa.save();
    await despesa.populate(['categoria', 'banco']);

    res.status(201).json(despesa);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao criar despesa' });
  }
});

// Atualizar despesa
router.put('/:id', auth, [
  body('data').isISO8601().withMessage('Data deve estar no formato válido'),
  body('descricao').notEmpty().withMessage('Descrição é obrigatória'),
  body('categoria').isMongoId().withMessage('Categoria inválida'),
  body('valor').isNumeric().withMessage('Valor deve ser numérico'),
  body('banco').isMongoId().withMessage('Banco inválido')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const despesa = await Despesa.findOneAndUpdate(
      { _id: req.params.id, usuario: req.userId },
      req.body,
      { new: true }
    ).populate(['categoria', 'banco']);

    if (!despesa) {
      return res.status(404).json({ message: 'Despesa não encontrada' });
    }

    res.json(despesa);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao atualizar despesa' });
  }
});

// Excluir despesa
router.delete('/:id', auth, async (req, res) => {
  try {
    const despesa = await Despesa.findOneAndDelete({
      _id: req.params.id,
      usuario: req.userId
    });

    if (!despesa) {
      return res.status(404).json({ message: 'Despesa não encontrada' });
    }

    res.json({ message: 'Despesa excluída com sucesso' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao excluir despesa' });
  }
});

module.exports = router;