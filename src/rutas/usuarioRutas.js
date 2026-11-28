/**
 * Rutas de la entidad Usuario.
 * Define los endpoints REST expuestos bajo /api/usuarios.
 */

const express = require('express');
const usuarioControlador = require('../controladores/usuarioControlador');
const { autenticar, autenticacionOpcional, permitirRoles } = require('../middlewares/autenticacion');

const router = express.Router();

router.post('/login', usuarioControlador.iniciarSesion);
router.post('/', autenticacionOpcional, usuarioControlador.registrarUsuario);
router.get('/perfil', autenticar, usuarioControlador.consultarPerfil);
router.get('/', autenticar, permitirRoles('administrador'), usuarioControlador.listarUsuarios);
router.get('/:id', autenticar, usuarioControlador.consultarUsuario);
router.put('/:id', autenticar, usuarioControlador.actualizarUsuario);
router.delete(
  '/:id',
  autenticar,
  permitirRoles('administrador'),
  usuarioControlador.eliminarUsuario
);

module.exports = router;
