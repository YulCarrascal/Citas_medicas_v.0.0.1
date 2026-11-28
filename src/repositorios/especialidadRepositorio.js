/**
 * Repositorio de acceso a datos para la entidad Especialidad.
 */

const { pool } = require('../configuracion/baseDeDatos');

const SQL_LISTAR = 'SELECT * FROM especialidades ORDER BY nombre';
const SQL_CONSULTAR_POR_ID = 'SELECT * FROM especialidades WHERE id_especialidad = ?';
const SQL_INSERTAR = 'INSERT INTO especialidades (nombre, descripcion) VALUES (?, ?)';
const SQL_ACTUALIZAR = 'UPDATE especialidades SET nombre = ?, descripcion = ? WHERE id_especialidad = ?';
const SQL_ELIMINAR = 'DELETE FROM especialidades WHERE id_especialidad = ?';

async function listar() {
  const [filas] = await pool.execute(SQL_LISTAR);
  return filas;
}

async function consultarPorId(idEspecialidad) {
  const [filas] = await pool.execute(SQL_CONSULTAR_POR_ID, [idEspecialidad]);
  return filas[0] || null;
}

async function insertar(especialidad) {
  const { nombre, descripcion = null } = especialidad;
  const [resultado] = await pool.execute(SQL_INSERTAR, [nombre, descripcion]);
  return resultado.insertId;
}

async function actualizar(especialidad) {
  const { idEspecialidad, nombre, descripcion = null } = especialidad;
  const [resultado] = await pool.execute(SQL_ACTUALIZAR, [nombre, descripcion, idEspecialidad]);
  return resultado.affectedRows > 0;
}

async function eliminar(idEspecialidad) {
  const [resultado] = await pool.execute(SQL_ELIMINAR, [idEspecialidad]);
  return resultado.affectedRows > 0;
}

module.exports = {
  listar,
  consultarPorId,
  insertar,
  actualizar,
  eliminar,
};
