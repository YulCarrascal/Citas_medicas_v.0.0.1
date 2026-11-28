/**
 * Rutas de Especialidad.
 * GET es publico (catalogo para el buscador).
 * POST, PUT y DELETE requieren rol administrador.
 */

const express = require('express');
const especialidadControlador = require('../controladores/especialidadControlador');
const { autenticar, permitirRoles } = require('../middlewares/autenticacion');

const router = express.Router();

router.get('/', especialidadControlador.listarEspecialidades);
router.post(
  '/',
  autenticar,
  permitirRoles('administrador'),
  especialidadControlador.crearEspecialidad
);
router.put(
  '/:id',
  autenticar,
  permitirRoles('administrador'),
  especialidadControlador.actualizarEspecialidad
);
router.delete(
  '/:id',
  autenticar,
  permitirRoles('administrador'),
  especialidadControlador.eliminarEspecialidad
);

module.exports = router;
