/**
 * Servicio de notificaciones del sistema.
 *
 * Implementa el patron Singleton: se instancia una unica vez y se
 * exporta esa misma instancia (`module.exports = new ServicioNotificaciones()`),
 * replicando el diseno definido en el prototipo original y en las
 * evidencias previas del proyecto (Java y Python).
 */
class ServicioNotificaciones {
  constructor() {
    this.notificaciones = [];
  }

  /**
   * Registra y "envia" una notificacion.
   * @param {string} tipo - Tipo de notificacion (SMS, EMAIL, etc.)
   * @param {string} mensaje - Contenido del mensaje.
   * @param {string} destinatario - Identificador del destinatario.
   */
  enviarNotificacion(tipo, mensaje, destinatario) {
    const notificacion = { tipo, mensaje, destinatario, fecha: new Date() };
    this.notificaciones.push(notificacion);
    console.log(`[${tipo}] Enviando a ${destinatario}: ${mensaje}`);
  }

  obtenerNotificaciones() {
    return this.notificaciones;
  }
}

// Se exporta una unica instancia: cualquier archivo que requiera este
// modulo obtiene siempre el mismo objeto (Singleton).
module.exports = new ServicioNotificaciones();
