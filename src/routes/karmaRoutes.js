const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
    createKarma,
    getKarma,
    getKarmaByPin,
    getKarmaByCorporacao,
    getKarmaByComentario,
    getKarmaStats,
    deleteKarma
} = require('../controllers/karmaController');

// Rotas públicas
router.get('/stats', getKarmaStats);
router.get('/pin/:idPin', getKarmaByPin);
router.get('/corporacao/:IdCorporacao', getKarmaByCorporacao);
router.get('/comentario/:idComentario', getKarmaByComentario);
router.get('/:id', getKarma);

// Rotas protegidas
router.post('/', authenticateToken, createKarma);
router.delete('/:id', authenticateToken, deleteKarma);

module.exports = router;

