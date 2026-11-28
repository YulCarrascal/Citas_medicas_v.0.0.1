/**
 * Middleware centralizado de manejo de errores.
 * Captura cualquier error no controlado que llegue via next(error)
 * y responde con un formato JSON consistente.
 *
 * El detalle tecnico solo se incluye fuera de produccion para no
 * exponer informacion interna (manual, seccion 14.1).
 */
function manejadorErrores(error, req, res, next) {
  console.error('[ERROR]', error.message);

  const respuesta = { mensaje: 'Ocurrio un error interno en el servidor' };
  if (process.env.NODE_ENV !== 'production') {
    respuesta.detalle = error.message;
  }

  return res.status(500).json(respuesta);
}

module.exports = manejadorErrores;
