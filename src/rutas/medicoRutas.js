/**
 * Rutas de Medicos.
 * El catalogo y la disponibilidad son publicos para que el paciente
 * pueda consultarlos antes de iniciar sesion.
 */

const express = require('express');
const medicoControlador = require('../controladores/medicoControlador');

const router = express.Router();

router.get('/', medicoControlador.listarMedicos);
router.get('/:id/disponibilidad', medicoControlador.consultarDisponibilidad);

module.exports = router;
