/**
 * Punto de entrada de la aplicacion.
 * Verifica la conexion a la base de datos y levanta el servidor HTTP.
 */

require('dotenv').config();
const app = require('./app');
const { verificarConexion } = require('./configuracion/baseDeDatos');

const PUERTO = process.env.PORT || process.env.PUERTO || 3000;

async function iniciarServidor() {
  try {
    await verificarConexion();
    console.log('Conexion a la base de datos establecida correctamente.');

    app.listen(PUERTO, () => {
      console.log(`Servidor de citas medicas escuchando en http://localhost:${PUERTO}`);
    });
  } catch (error) {
    console.error('No fue posible iniciar el servidor:', error.message);
    process.exit(1);
  }
}

iniciarServidor();
