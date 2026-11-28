/**
 * Rutas de Reportes.
 * Todas requieren rol administrador.
 */

const express = require('express');
const citaControlador = require('../controladores/citaControlador');
const { autenticar, permitirRoles } = require('../middlewares/autenticacion');

const router = express.Router();

router.use(autenticar, permitirRoles('administrador'));

router.get('/citas-mes', citaControlador.reporteCitasPorMes);
router.get('/resumen', citaControlador.resumenGeneral);

module.exports = router;
