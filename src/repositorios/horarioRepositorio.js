/**
 * Repositorio de acceso a datos para la entidad Horario.
 * Cada fila representa un bloque de disponibilidad de un medico.
 */

const { pool } = require('../configuracion/baseDeDatos');

const SQL_LISTAR_POR_MEDICO = `
  SELECT * FROM horarios
  WHERE id_medico = ?
  ORDER BY dia_semana, hora_inicio
`;
const SQL_LISTAR_POR_MEDICO_DIA = `
  SELECT * FROM horarios
  WHERE id_medico = ? AND dia_semana = ? AND activo = TRUE
  ORDER BY hora_inicio
`;
const SQL_CONSULTAR_POR_ID = 'SELECT * FROM horarios WHERE id_horario = ?';
const SQL_INSERTAR =
  'INSERT INTO horarios (id_medico, dia_semana, hora_inicio, hora_fin) VALUES (?, ?, ?, ?)';
const SQL_ACTUALIZAR =
  'UPDATE horarios SET dia_semana = ?, hora_inicio = ?, hora_fin = ?, activo = ? WHERE id_horario = ?';
const SQL_ELIMINAR = 'DELETE FROM horarios WHERE id_horario = ?';

async function listarPorMedico(idMedico) {
  const [filas] = await pool.execute(SQL_LISTAR_POR_MEDICO, [idMedico]);
  return filas;
}

async function listarPorMedicoYDia(idMedico, diaSemana) {
  const [filas] = await pool.execute(SQL_LISTAR_POR_MEDICO_DIA, [idMedico, diaSemana]);
  return filas;
}

async function consultarPorId(idHorario) {
  const [filas] = await pool.execute(SQL_CONSULTAR_POR_ID, [idHorario]);
  return filas[0] || null;
}

async function insertar(horario) {
  const { idMedico, diaSemana, horaInicio, horaFin } = horario;
  const [resultado] = await pool.execute(SQL_INSERTAR, [
    idMedico,
    diaSemana,
    horaInicio,
    horaFin,
  ]);
  return resultado.insertId;
}

async function actualizar(horario) {
  const { idHorario, diaSemana, horaInicio, horaFin, activo = true } = horario;
  const [resultado] = await pool.execute(SQL_ACTUALIZAR, [
    diaSemana,
    horaInicio,
    horaFin,
    activo,
    idHorario,
  ]);
  return resultado.affectedRows > 0;
}

async function eliminar(idHorario) {
  const [resultado] = await pool.execute(SQL_ELIMINAR, [idHorario]);
  return resultado.affectedRows > 0;
}

module.exports = {
  listarPorMedico,
  listarPorMedicoYDia,
  consultarPorId,
  insertar,
  actualizar,
  eliminar,
};
