const express = require('express');
const router = express.Router();
const { obtenerCompetencias, guardarCompetenciasEstudiante } = require('../controllers/competenciaController');

// Cuando alguien haga un GET a esta ruta, llamamos al cocinero (controlador)
router.get('/', obtenerCompetencias);

// POST: Para enviarle datos al servidor y que los guarde
router.post('/guardar', guardarCompetenciasEstudiante);

module.exports = router;