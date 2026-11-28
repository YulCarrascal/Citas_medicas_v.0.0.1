/**
 * Configuracion de autenticacion con JWT.
 *
 * Centraliza la firma y verificacion de tokens para que todos los
 * modulos usen el mismo secreto y el mismo tiempo de expiracion
 * (RNF-02: cierre de sesion tras 15 minutos de inactividad).
 */

const jwt = require('jsonwebtoken');

const SECRETO = process.env.JWT_SECRETO || 'CAMBIAR_POR_UN_SECRETO_LARGO';
const EXPIRACION = process.env.JWT_EXPIRACION || '15m';

/**
 * Firma un token con los datos minimos del usuario autenticado.
 * @param {{idUsuario:number, nombre:string, email:string, rol:string}} usuario
 * @returns {string} token JWT
 */
function firmarToken(usuario) {
  return jwt.sign(
    {
      idUsuario: usuario.id_usuario,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    },
    SECRETO,
    { expiresIn: EXPIRACION }
  );
}

/**
 * Verifica un token y retorna su contenido.
 * Lanza un error si el token es invalido o expiro.
 * @param {string} token
 */
function verificarToken(token) {
  return jwt.verify(token, SECRETO);
}

module.exports = { firmarToken, verificarToken, EXPIRACION };
