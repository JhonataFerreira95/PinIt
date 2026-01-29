const express = require('express');
const router = express.Router();
const { loginUsuario, loginCorporacao } = require('../controllers/authController');

router.post('/usuario', loginUsuario);
router.post('/corporacao', loginCorporacao);

module.exports = router;


