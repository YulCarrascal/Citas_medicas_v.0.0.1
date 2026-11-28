/**
 * Modulo de configuracion de la base de datos.
 *
 * Crea un "pool" de conexiones MySQL que se reutiliza en toda la
 * aplicacion. En Node.js el propio modulo actua como Singleton:
 * la primera vez que se importa se crea el pool, y cualquier otro
 * archivo que haga `require('./baseDeDatos')` recibe la misma
 * instancia (Node cachea los modulos), siguiendo el mismo patron
 * Singleton usado en las evidencias anteriores del proyecto.
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

// Pool de conexiones: mas eficiente que abrir/cerrar una conexion
// por cada peticion HTTP.
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USUARIO || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NOMBRE || 'citas_medicas',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONEXIONES || 5),
  queueLimit: 0,
  ssl: process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: false }
    : undefined,
  // Las fechas se devuelven como texto ('YYYY-MM-DD HH:mm:ss') para
  // evitar desfases de zona horaria entre MySQL y el navegador.
  dateStrings: true,
});

/**
 * Verifica que la conexion a la base de datos este disponible.
 * Se usa al iniciar el servidor para fallar rapido si la BD no responde.
 */
async function verificarConexion() {
  const conexion = await pool.getConnection();
  await conexion.ping();
  conexion.release();
}

module.exports = { pool, verificarConexion };
