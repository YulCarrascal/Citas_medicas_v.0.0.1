/**
 * Middlewares de autenticacion y autorizacion por rol.
 *
 * - `autenticar`: exige un token JWT valido en la cabecera
 *   `Authorization: Bearer <token>`.
 * - `autenticacionOpcional`: adjunta el usuario si viene token, pero
 *   permite continuar sin el (usado en el registro publico).
 * - `permitirRoles`: restringe el acceso a los roles indicados.
 *
 * La autorizacion real se valida aqui y en los controladores; ocultar
 * botones en la interfaz no es suficiente (manual, seccion 14.1).
 */

const { verificarToken } = require('../configuracion/autenticacion');

/**
 * Extrae el token de la cabecera Authorization.
 * @param {import('express').Request} req
 * @returns {string|null}
 */
function extraerToken(req) {
  const cabecera = req.headers.authorization || '';
  if (!cabecera.startsWith('Bearer ')) return null;
  return cabecera.slice(7).trim();
}

/**
 * Middleware que exige autenticacion.
 */
function autenticar(req, res, next) {
  const token = extraerToken(req);
  if (!token) {
    return res.status(401).json({ mensaje: 'Debe iniciar sesion para continuar' });
  }

  try {
    req.usuario = verificarToken(token);
    return next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Sesion invalida o expirada' });
  }
}

/**
 * Middleware que adjunta el usuario si hay token, sin bloquear la peticion.
 */
function autenticacionOpcional(req, res, next) {
  const token = extraerToken(req);
  if (token) {
    try {
      req.usuario = verificarToken(token);
    } catch (error) {
      req.usuario = null;
    }
  }
  return next();
}

/**
 * Genera un middleware que permite solo los roles indicados.
 * Debe usarse despues de `autenticar`.
 * @param {...string} roles
 */
function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: 'No tiene permisos para realizar esta accion' });
    }
    return next();
  };
}

module.exports = { autenticar, autenticacionOpcional, permitirRoles };
