/**
 * Repositorio de acceso a datos para la entidad Cita.
 * Contiene las operaciones de insercion, consulta, reprogramacion,
 * cancelacion y eliminacion sobre la tabla `citas`.
 */

const { pool } = require('../configuracion/baseDeDatos');

const SELECT_BASE = `
  SELECT c.*,
         up.nombre AS nombre_paciente,
         um.nombre AS nombre_medico,
         em.nombre AS especialidad_medico
  FROM citas c
  JOIN usuarios up ON c.id_paciente = up.id_usuario
  JOIN usuarios um ON c.id_medico = um.id_usuario
  LEFT JOIN especialidades em ON um.id_especialidad = em.id_especialidad
`;

const SQL_INSERTAR =
  "INSERT INTO citas (id_paciente, id_medico, fecha_hora, motivo, estado) VALUES (?, ?, ?, ?, 'agendada')";

const SQL_CONSULTAR_POR_ID = `${SELECT_BASE} WHERE c.id_cita = ?`;

const SQL_AGENDA_PACIENTE = `${SELECT_BASE} WHERE c.id_paciente = ? ORDER BY c.fecha_hora`;

const SQL_AGENDA_MEDICO = `${SELECT_BASE} WHERE c.id_medico = ? ORDER BY c.fecha_hora`;

const SQL_ACTIVAS_POR_MEDICO_FECHA = `
  SELECT id_cita, fecha_hora
  FROM citas
  WHERE id_medico = ?
    AND DATE(fecha_hora) = ?
    AND estado IN ('agendada', 'reprogramada')
`;

const SQL_EXISTE_ACTIVA = `
  SELECT id_cita
  FROM citas
  WHERE id_medico = ?
    AND fecha_hora = ?
    AND estado IN ('agendada', 'reprogramada')
    AND (? IS NULL OR id_cita <> ?)
  LIMIT 1
`;

const SQL_REPROGRAMAR = "UPDATE citas SET fecha_hora = ?, estado = 'reprogramada' WHERE id_cita = ?";
const SQL_CANCELAR = "UPDATE citas SET estado = 'cancelada' WHERE id_cita = ?";
const SQL_ELIMINAR = 'DELETE FROM citas WHERE id_cita = ?';
const SQL_CONTAR_POR_MES =
  'SELECT COUNT(*) AS total FROM citas WHERE YEAR(fecha_hora) = ? AND MONTH(fecha_hora) = ?';
const SQL_RESUMEN_ESTADOS =
  "SELECT estado, COUNT(*) AS total FROM citas GROUP BY estado ORDER BY estado";
const SQL_CONTAR_POR_ROL =
  "SELECT rol, COUNT(*) AS total FROM usuarios WHERE activo = TRUE GROUP BY rol";

/**
 * Inserta una nueva cita y retorna el id generado.
 * @param {{idPaciente:number, idMedico:number, fechaHora:string, motivo:string}} cita
 * @returns {Promise<number>}
 */
async function insertar(cita) {
  const { idPaciente, idMedico, fechaHora, motivo } = cita;
  const [resultado] = await pool.execute(SQL_INSERTAR, [idPaciente, idMedico, fechaHora, motivo]);
  return resultado.insertId;
}

/**
 * Consulta una cita por su id, incluyendo los nombres de paciente y medico.
 * @param {number} idCita
 */
async function consultarPorId(idCita) {
  const [filas] = await pool.execute(SQL_CONSULTAR_POR_ID, [idCita]);
  return filas[0] || null;
}

/**
 * Consulta la agenda de un usuario segun su rol (paciente o medico).
 * @param {number} idUsuario
 * @param {'paciente'|'medico'} rol
 */
async function consultarAgendaPorUsuario(idUsuario, rol) {
  const consulta = rol === 'medico' ? SQL_AGENDA_MEDICO : SQL_AGENDA_PACIENTE;
  const [filas] = await pool.execute(consulta, [idUsuario]);
  return filas;
}

/**
 * Retorna las citas activas de un medico en una fecha.
 * @param {number} idMedico
 * @param {string} fecha 'YYYY-MM-DD'
 */
async function consultarActivasPorMedicoYFecha(idMedico, fecha) {
  const [filas] = await pool.execute(SQL_ACTIVAS_POR_MEDICO_FECHA, [idMedico, fecha]);
  return filas;
}

/**
 * Indica si ya existe una cita activa del medico en una fecha y hora.
 * @param {number} idMedico
 * @param {string} fechaHora 'YYYY-MM-DD HH:mm:ss'
 * @param {number|null} idCitaExcluir
 * @returns {Promise<boolean>}
 */
async function existeCitaActivaEnFranja(idMedico, fechaHora, idCitaExcluir = null) {
  const [filas] = await pool.execute(SQL_EXISTE_ACTIVA, [
    idMedico,
    fechaHora,
    idCitaExcluir,
    idCitaExcluir,
  ]);
  return filas.length > 0;
}

/**
 * Reprograma una cita a una nueva fecha y hora.
 * @param {number} idCita
 * @param {string} nuevaFecha - formato 'YYYY-MM-DD HH:mm:ss'
 * @returns {Promise<boolean>}
 */
async function reprogramar(idCita, nuevaFecha) {
  const [resultado] = await pool.execute(SQL_REPROGRAMAR, [nuevaFecha, idCita]);
  return resultado.affectedRows > 0;
}

/**
 * Marca una cita como cancelada (no la elimina).
 * @param {number} idCita
 * @returns {Promise<boolean>}
 */
async function cancelar(idCita) {
  const [resultado] = await pool.execute(SQL_CANCELAR, [idCita]);
  return resultado.affectedRows > 0;
}

/**
 * Elimina definitivamente una cita.
 * @param {number} idCita
 * @returns {Promise<boolean>}
 */
async function eliminar(idCita) {
  const [resultado] = await pool.execute(SQL_ELIMINAR, [idCita]);
  return resultado.affectedRows > 0;
}

/**
 * Cuenta el total de citas agendadas en un mes/anio especifico (reporte).
 * @param {number} anio
 * @param {number} mes
 * @returns {Promise<number>}
 */
async function contarCitasPorMes(anio, mes) {
  const [filas] = await pool.execute(SQL_CONTAR_POR_MES, [anio, mes]);
  return filas[0].total;
}

/**
 * Resumen general para el panel del administrador.
 */
async function obtenerResumen() {
  const [porEstado] = await pool.execute(SQL_RESUMEN_ESTADOS);
  const [porRol] = await pool.execute(SQL_CONTAR_POR_ROL);
  return { porEstado, porRol };
}

module.exports = {
  insertar,
  consultarPorId,
  consultarAgendaPorUsuario,
  consultarActivasPorMedicoYFecha,
  existeCitaActivaEnFranja,
  reprogramar,
  cancelar,
  eliminar,
  contarCitasPorMes,
  obtenerResumen,
};
