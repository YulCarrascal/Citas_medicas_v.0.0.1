/**
 * Rutas de la entidad Cita.
 * Define los endpoints REST expuestos bajo /api/citas.
 */

const express = require('express');
const citaControlador = require('../controladores/citaControlador');
const { autenticar, permitirRoles } = require('../middlewares/autenticacion');

const router = express.Router();

router.post('/', autenticar, permitirRoles('paciente'), citaControlador.solicitarCita);
router.get('/mias', autenticar, permitirRoles('paciente'), citaControlador.consultarMisCitas);
router.get('/agenda/:idUsuario', autenticar, citaControlador.consultarAgenda);
router.get('/:id', autenticar, citaControlador.consultarCita);
router.put('/:id/reprogramar', autenticar, citaControlador.reprogramarCita);
router.put('/:id/cancelar', autenticar, citaControlador.cancelarCita);
router.delete(
  '/:id',
  autenticar,
  permitirRoles('administrador'),
  citaControlador.eliminarCita
);

module.exports = router;
