const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
    createComentario,
    getComentario,
    getComentariosByPin,
    getComentariosByUsuario,
    getComentariosByCorporacao,
    getAllComentarios,
    updateComentario,
    deleteComentario
} = require('../controllers/comentarioController');

// Rotas públicas
router.get('/', getAllComentarios);
router.get('/pin/:idPin', getComentariosByPin);
router.get('/usuario/:idUsuario', getComentariosByUsuario);
router.get('/corporacao/:idCorporacao', getComentariosByCorporacao);
router.get('/:id', getComentario);

// Rotas protegidas
router.post('/', authenticateToken, createComentario);
router.put('/:id', authenticateToken, updateComentario);
router.delete('/:id', authenticateToken, deleteComentario);

module.exports = router;

