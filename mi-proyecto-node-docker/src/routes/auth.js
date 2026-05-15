const express = require('express');
const router = express.Router();
const { registrarUsuario, loginUsuario } = require('../controllers/authController');

// POST: Para enviar los datos del formulario de registro
router.post('/registro', registrarUsuario);

// POST: Para enviar las credenciales del formulario de login
router.post('/login', loginUsuario);

module.exports = router;