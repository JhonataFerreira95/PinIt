const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
    createPin,
    getPin,
    getAllPins,
    getPinsByLocation,
    updatePin,
    deletePin
} = require('../controllers/pinController');

// Rotas públicas
router.get('/', getAllPins);
router.get('/location', getPinsByLocation);
router.get('/:id', getPin);

// Rotas protegidas
router.post('/', authenticateToken, createPin);
router.put('/:id', authenticateToken, updatePin);
router.delete('/:id', authenticateToken, deletePin);

module.exports = router;


