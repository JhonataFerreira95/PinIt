const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
    createUsuario,
    getUsuario,
    getAllUsuarios,
    updateUsuario,
    deleteUsuario
} = require('../controllers/usuarioController');

// Rotas públicas
router.post('/', createUsuario);

// Rotas protegidas
router.get('/', authenticateToken, getAllUsuarios);
router.get('/:id', authenticateToken, getUsuario);
router.put('/:id', authenticateToken, updateUsuario);
router.delete('/:id', authenticateToken, deleteUsuario);

module.exports = router;


