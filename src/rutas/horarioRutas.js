/**
 * Rutas de Horarios.
 * Requieren sesion iniciada; cada medico administra los suyos y el
 * administrador puede gestionar los de cualquier medico.
 */

const express = require('express');
const horarioControlador = require('../controladores/horarioControlador');
const { autenticar, permitirRoles } = require('../middlewares/autenticacion');

const router = express.Router();

router.use(autenticar, permitirRoles('medico', 'administrador'));

router.get('/medico/:idMedico', horarioControlador.listarHorarios);
router.post('/', horarioControlador.crearHorario);
router.put('/:id', horarioControlador.actualizarHorario);
router.delete('/:id', horarioControlador.eliminarHorario);

module.exports = router;
