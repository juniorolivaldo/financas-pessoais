const express = require('express');
const Receita = require('../models/Receita');
const Despesa = require('../models/Despesa');
const auth = require('../middleware/auth');

const router = express.Router();

// Obter resumo financeiro
router.get('/', auth, async (req, res) => {
  try {
    const { mes, ano, categoria, banco } = req.query;
    let filtro = { usuario: req.userId };

    // Aplicar filtros de data
    if (mes && ano) {
      const dataInicio = new Date(ano, mes - 1, 1);
      const dataFim = new Date(ano, mes, 0);
      filtro.data = { $gte: dataInicio, $lte: dataFim };
    } else if (ano) {
      const dataInicio = new Date(ano, 0, 1);
      const dataFim = new Date(ano, 11, 31);
      filtro.data = { $gte: dataInicio, $lte: dataFim };
    }

    // Aplicar filtros opcionais
    if (categoria) filtro.categoria = categoria;
    if (banco) filtro.banco = banco;

    // Buscar receitas e despesas
    const [receitas, despesas] = await Promise.all([
      Receita.find(filtro).populate(['categoria', 'banco']),
      Despesa.find(filtro).populate(['categoria', 'banco'])
    ]);

    // Calcular totais
    const totalReceitas = receitas.reduce((sum, r) => sum + r.valor, 0);
    const totalDespesas = despesas.reduce((sum, d) => sum + d.valor, 0);
    const saldoConta = totalReceitas - totalDespesas;

    const receitasRecebidas = receitas.filter(r => r.recebido).reduce((sum, r) => sum + r.valor, 0);
    const despesasPagas = despesas.filter(d => d.pago).reduce((sum, d) => sum + d.valor, 0);
    const saldoLiquido = receitasRecebidas - despesasPagas;

    // Agrupar por banco
    const porBanco = {};
    
    receitas.forEach(r => {
      const banco = r.banco.descricao;
      if (!porBanco[banco]) porBanco[banco] = { receitas: 0, despesas: 0 };
      porBanco[banco].receitas += r.valor;
    });

    despesas.forEach(d => {
      const banco = d.banco.descricao;
      if (!porBanco[banco]) porBanco[banco] = { receitas: 0, despesas: 0 };
      porBanco[banco].despesas += d.valor;
    });

    const grafikoBanco = Object.keys(porBanco).map(banco => ({
      nome: banco,
      receitas: porBanco[banco].receitas,
      despesas: porBanco[banco].despesas,
      saldo: porBanco[banco].receitas - porBanco[banco].despesas
    }));

    // Agrupar por categoria
    const porCategoria = {};
    
    receitas.forEach(r => {
      const categoria = r.categoria.descricao;
      if (!porCategoria[categoria]) porCategoria[categoria] = { receitas: 0, despesas: 0 };
      porCategoria[categoria].receitas += r.valor;
    });

    despesas.forEach(d => {
      const categoria = d.categoria.descricao;
      if (!porCategoria[categoria]) porCategoria[categoria] = { receitas: 0, despesas: 0 };
      porCategoria[categoria].despesas += d.valor;
    });

    const graficoCategoria = Object.keys(porCategoria).map(categoria => ({
      nome: categoria,
      receitas: porCategoria[categoria].receitas,
      despesas: porCategoria[categoria].despesas,
      saldo: porCategoria[categoria].receitas - porCategoria[categoria].despesas
    }));

    res.json({
      cards: {
        saldoConta: saldoConta,
        totalReceitas: totalReceitas,
        totalDespesas: totalDespesas,
        saldoLiquido: saldoLiquido
      },
      graficos: {
        porBanco: grafikoBanco,
        porCategoria: graficoCategoria
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar resumo financeiro' });
  }
});

module.exports = router;