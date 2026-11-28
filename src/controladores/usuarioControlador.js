/**
 * Controlador de Usuario.
 * Orquesta las peticiones HTTP relacionadas con usuarios: registro,
 * inicio de sesion, consulta, actualizacion y eliminacion.
 *
 * Seguridad aplicada:
 * - Contrasenas cifradas con bcrypt (nunca texto plano).
 * - Inicio de sesion con JWT de 15 minutos.
 * - Un paciente solo puede consultar y editar su propio perfil.
 * - Solo el administrador puede listar, eliminar o cambiar roles.
 */

const bcrypt = require('bcryptjs');
const usuarioRepositorio = require('../repositorios/usuarioRepositorio');
const especialidadRepositorio = require('../repositorios/especialidadRepositorio');
const servicioNotificaciones = require('../servicios/servicioNotificaciones');
const { firmarToken } = require('../configuracion/autenticacion');

const ROLES_VALIDOS = ['paciente', 'medico', 'administrador'];
const COSTO_BCRYPT = 10;

/**
 * Valida el formato basico de un correo electronico.
 * @param {string} email
 */
function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Indica si una cadena ya es un hash bcrypt.
 * @param {string} password
 */
function esHashBcrypt(password) {
  return typeof password === 'string' && password.startsWith('$2');
}

/**
 * POST /api/usuarios
 * Registra un nuevo usuario.
 * - Sin sesion: solo permite crear pacientes (registro publico).
 * - Administrador: puede crear medicos y administradores.
 */
async function registrarUsuario(req, res, next) {
  try {
    const { nombre, email, password, rol, idEspecialidad, registroProfesional, telefono } = req.body;
    const esAdmin = req.usuario?.rol === 'administrador';

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'nombre, email y password son obligatorios' });
    }
    if (!emailValido(email)) {
      return res.status(400).json({ mensaje: 'El correo electronico no es valido' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ mensaje: 'La contrasena debe tener al menos 6 caracteres' });
    }

    const rolSolicitado = rol || 'paciente';
    if (!ROLES_VALIDOS.includes(rolSolicitado)) {
      return res.status(400).json({ mensaje: 'Rol no valido' });
    }
    if (rolSolicitado !== 'paciente' && !esAdmin) {
      return res
        .status(403)
        .json({ mensaje: 'Solo el administrador puede crear usuarios con ese rol' });
    }
    if (rolSolicitado === 'medico' && !idEspecialidad) {
      return res.status(400).json({ mensaje: 'El medico debe tener una especialidad' });
    }
    if (rolSolicitado === 'medico') {
      const especialidad = await especialidadRepositorio.consultarPorId(Number(idEspecialidad));
      if (!especialidad) {
        return res.status(400).json({ mensaje: 'La especialidad indicada no existe' });
      }
    }

    const passwordHash = await bcrypt.hash(String(password), COSTO_BCRYPT);
    const idUsuario = await usuarioRepositorio.insertar({
      nombre,
      email,
      password: passwordHash,
      rol: rolSolicitado,
      idEspecialidad: rolSolicitado === 'medico' ? Number(idEspecialidad) : null,
      registroProfesional: rolSolicitado === 'medico' ? registroProfesional || null : null,
      telefono: telefono || null,
    });

    servicioNotificaciones.enviarNotificacion(
      'EMAIL',
      'Registro exitoso en el sistema de citas medicas',
      email
    );

    return res.status(201).json({ mensaje: 'Usuario registrado exitosamente', idUsuario });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'El correo o registro profesional ya esta registrado' });
    }
    return next(error);
  }
}

/**
 * POST /api/usuarios/login
 * Valida las credenciales y emite un token JWT.
 */
async function iniciarSesion(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ mensaje: 'email y password son obligatorios' });
    }

    const usuario = await usuarioRepositorio.consultarPorEmail(email);
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ mensaje: 'Credenciales invalidas' });
    }

    let credencialesValidas = false;
    if (esHashBcrypt(usuario.password)) {
      credencialesValidas = await bcrypt.compare(String(password), usuario.password);
    } else {
      // Compatibilidad con registros antiguos en texto plano: si coincide,
      // se actualiza inmediatamente a un hash seguro.
      credencialesValidas = usuario.password === String(password);
      if (credencialesValidas) {
        const nuevoHash = await bcrypt.hash(String(password), COSTO_BCRYPT);
        await usuarioRepositorio.actualizarPassword(usuario.id_usuario, nuevoHash);
      }
    }

    if (!credencialesValidas) {
      return res.status(401).json({ mensaje: 'Credenciales invalidas' });
    }

    const token = firmarToken(usuario);
    const usuarioSeguro = await usuarioRepositorio.consultarPorId(usuario.id_usuario);

    return res.status(200).json({
      mensaje: 'Inicio de sesion exitoso',
      token,
      usuario: usuarioSeguro,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/usuarios/perfil
 * Retorna el perfil del usuario autenticado.
 */
async function consultarPerfil(req, res, next) {
  try {
    const usuario = await usuarioRepositorio.consultarPorId(req.usuario.idUsuario);
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
    return res.status(200).json(usuario);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/usuarios
 * Lista todos los usuarios (solo administrador).
 */
async function listarUsuarios(req, res, next) {
  try {
    const usuarios = await usuarioRepositorio.consultarTodos();
    return res.status(200).json(usuarios);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/usuarios/:id
 * Consulta un usuario por id. Un paciente solo puede verse a si mismo.
 */
async function consultarUsuario(req, res, next) {
  try {
    const idUsuario = Number(req.params.id);
    const esAdmin = req.usuario.rol === 'administrador';
    if (!esAdmin && req.usuario.idUsuario !== idUsuario) {
      return res.status(403).json({ mensaje: 'No tiene permisos para consultar este usuario' });
    }

    const usuario = await usuarioRepositorio.consultarPorId(idUsuario);
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
    return res.status(200).json(usuario);
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/usuarios/:id
 * Actualiza un usuario.
 * - El propio usuario puede cambiar nombre, email, telefono y contrasena.
 * - El administrador puede ademas cambiar rol, estado y especialidad.
 */
async function actualizarUsuario(req, res, next) {
  try {
    const idUsuario = Number(req.params.id);
    const esAdmin = req.usuario.rol === 'administrador';
    if (!esAdmin && req.usuario.idUsuario !== idUsuario) {
      return res.status(403).json({ mensaje: 'No tiene permisos para editar este usuario' });
    }

    const actual = await usuarioRepositorio.consultarPorId(idUsuario);
    if (!actual) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    const { nombre, email, password, telefono } = req.body;
    const rol = esAdmin ? req.body.rol || actual.rol : actual.rol;
    const activo =
      esAdmin && req.body.activo !== undefined
        ? [true, 'true', 1, '1'].includes(req.body.activo)
        : actual.activo;
    const idEspecialidad = esAdmin
      ? req.body.idEspecialidad ?? actual.id_especialidad
      : actual.id_especialidad;
    const registroProfesional = esAdmin
      ? req.body.registroProfesional ?? actual.registro_profesional
      : actual.registro_profesional;

    if (rol && !ROLES_VALIDOS.includes(rol)) {
      return res.status(400).json({ mensaje: 'Rol no valido' });
    }
    if (email && !emailValido(email)) {
      return res.status(400).json({ mensaje: 'El correo electronico no es valido' });
    }
    if (password && String(password).length < 6) {
      return res.status(400).json({ mensaje: 'La contrasena debe tener al menos 6 caracteres' });
    }

    const actualizado = await usuarioRepositorio.actualizar({
      idUsuario,
      nombre: nombre || actual.nombre,
      email: email || actual.email,
      rol,
      activo,
      idEspecialidad,
      registroProfesional,
      telefono: telefono !== undefined ? telefono : actual.telefono,
    });

    if (!actualizado) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    if (password) {
      const hash = await bcrypt.hash(String(password), COSTO_BCRYPT);
      await usuarioRepositorio.actualizarPassword(idUsuario, hash);
    }

    return res.status(200).json({ mensaje: 'Usuario actualizado exitosamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'El correo o registro profesional ya esta registrado' });
    }
    return next(error);
  }
}

/**
 * DELETE /api/usuarios/:id
 * Elimina un usuario (solo administrador).
 */
async function eliminarUsuario(req, res, next) {
  try {
    const idUsuario = Number(req.params.id);
    if (idUsuario === req.usuario.idUsuario) {
      return res.status(400).json({ mensaje: 'No puede eliminar su propia cuenta' });
    }

    const eliminado = await usuarioRepositorio.eliminar(idUsuario);
    if (!eliminado) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
    return res.status(200).json({ mensaje: 'Usuario eliminado exitosamente' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res
        .status(409)
        .json({ mensaje: 'No se puede eliminar: el usuario tiene citas asociadas' });
    }
    return next(error);
  }
}

module.exports = {
  registrarUsuario,
  iniciarSesion,
  consultarPerfil,
  listarUsuarios,
  consultarUsuario,
  actualizarUsuario,
  eliminarUsuario,
};
