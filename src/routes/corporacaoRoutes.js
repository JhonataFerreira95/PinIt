const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
    createCorporacao,
    getCorporacao,
    getAllCorporacoes,
    updateCorporacao,
    deleteCorporacao
} = require('../controllers/corporacaoController');

// Rotas públicas
router.post('/', createCorporacao);

// Rotas protegidas
router.get('/', authenticateToken, getAllCorporacoes);
router.get('/:id', authenticateToken, getCorporacao);
router.put('/:id', authenticateToken, updateCorporacao);
router.delete('/:id', authenticateToken, deleteCorporacao);

module.exports = router;


