const express = require('express');
const { body, validationResult } = require('express-validator');
const Receita = require('../models/Receita');
const auth = require('../middleware/auth');

const router = express.Router();

// Listar receitas
router.get('/', auth, async (req, res) => {
  try {
    const { mes, ano, categoria, banco } = req.query;
    let filtro = { usuario: req.userId };

    // Filtros opcionais
    if (mes && ano) {
      const mesNum = parseInt(mes, 10);
      const anoNum = parseInt(ano, 10);
      if (!isNaN(mesNum) && !isNaN(anoNum)) {
        const dataInicio = new Date(anoNum, mesNum - 1, 1);
        const dataFim = new Date(anoNum, mesNum, 0);
        if (!isNaN(dataInicio.getTime()) && !isNaN(dataFim.getTime())) {
          filtro.data = { $gte: dataInicio, $lte: dataFim };
        }
      }
    } else if (ano) {
      const anoNum = parseInt(ano, 10);
      if (!isNaN(anoNum)) {
        const dataInicio = new Date(anoNum, 0, 1);
        const dataFim = new Date(anoNum, 11, 31);
        if (!isNaN(dataInicio.getTime()) && !isNaN(dataFim.getTime())) {
          filtro.data = { $gte: dataInicio, $lte: dataFim };
        }
      }
    }

    if (categoria  && mongoose.Types.ObjectId.isValid(categoria)) filtro.categoria = categoria;
    if (banco  && mongoose.Types.ObjectId.isValid(banco)) filtro.banco = banco;

    const receitas = await Receita.find(filtro)
      .populate('categoria', 'descricao')
      .populate('banco', 'descricao')
      .sort({ data: -1 });

    res.json(receitas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar receitas' });
  }
});

// Criar receita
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

    // Garantir que a data seja válida
    const dataConvertida = new Date(req.body.data);
    if (isNaN(dataConvertida.getTime())) {
      return res.status(400).json({ errors: [{ msg: 'Data inválida', param: 'data' }] });
    }

    const receita = new Receita({
      ...req.body,
      data: dataConvertida,
      usuario: req.userId
    });

    await receita.save();
    await receita.populate(['categoria', 'banco']);

    res.status(201).json(receita);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao criar receita' });
  }
});

// Atualizar receita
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

    // Garantir que a data seja válida
    const dataConvertida = new Date(req.body.data);
    if (isNaN(dataConvertida.getTime())) {
      return res.status(400).json({ errors: [{ msg: 'Data inválida', param: 'data' }] });
    }

    const receita = await Receita.findOneAndUpdate(
      { _id: req.params.id, usuario: req.userId },
      { ...req.body, data: dataConvertida },
      { new: true }
    ).populate(['categoria', 'banco']);

    if (!receita) {
      return res.status(404).json({ message: 'Receita não encontrada' });
    }

    res.json(receita);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao atualizar receita' });
  }
});
// Excluir receita
router.delete('/:id', auth, async (req, res) => {
  try {
    const receita = await Receita.findOneAndDelete({
      _id: req.params.id,
      usuario: req.userId
    });

    if (!receita) {
      return res.status(404).json({ message: 'Receita não encontrada' });
    }

    res.json({ message: 'Receita excluída com sucesso' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao excluir receita' });
  }
});

module.exports = router;