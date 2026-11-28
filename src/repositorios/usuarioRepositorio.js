/**
 * Repositorio de acceso a datos para la entidad Usuario.
 * Contiene las operaciones de insercion, consulta, actualizacion
 * y eliminacion sobre la tabla `usuarios`.
 *
 * Las consultas de listado no retornan la columna `password`.
 */

const { pool } = require('../configuracion/baseDeDatos');

const COLUMNAS_PUBLICAS = `
  u.id_usuario, u.nombre, u.email, u.rol, u.id_especialidad,
  u.registro_profesional, u.telefono, u.fecha_registro, u.activo,
  e.nombre AS especialidad
`;

const SQL_INSERTAR = `
  INSERT INTO usuarios
    (nombre, email, password, rol, id_especialidad, registro_profesional, telefono)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`;
const SQL_CONSULTAR_POR_ID = `
  SELECT ${COLUMNAS_PUBLICAS}
  FROM usuarios u
  LEFT JOIN especialidades e ON u.id_especialidad = e.id_especialidad
  WHERE u.id_usuario = ?
`;
const SQL_CONSULTAR_POR_EMAIL = 'SELECT * FROM usuarios WHERE email = ?';
const SQL_CONSULTAR_TODOS = `
  SELECT ${COLUMNAS_PUBLICAS}
  FROM usuarios u
  LEFT JOIN especialidades e ON u.id_especialidad = e.id_especialidad
  ORDER BY u.id_usuario
`;
const SQL_ACTUALIZAR = `
  UPDATE usuarios
  SET nombre = ?, email = ?, rol = ?, activo = ?, id_especialidad = ?,
      registro_profesional = ?, telefono = ?
  WHERE id_usuario = ?
`;
const SQL_ACTUALIZAR_PASSWORD = 'UPDATE usuarios SET password = ? WHERE id_usuario = ?';
const SQL_ELIMINAR = 'DELETE FROM usuarios WHERE id_usuario = ?';
const SQL_LISTAR_MEDICOS = `
  SELECT ${COLUMNAS_PUBLICAS}
  FROM usuarios u
  LEFT JOIN especialidades e ON u.id_especialidad = e.id_especialidad
  WHERE u.rol = 'medico' AND u.activo = TRUE
    AND (? IS NULL OR u.id_especialidad = ?)
  ORDER BY u.nombre
`;

/**
 * Inserta un nuevo usuario y retorna el id generado.
 * @param {{nombre:string, email:string, password:string, rol:string,
 *          idEspecialidad?:number|null, registroProfesional?:string|null,
 *          telefono?:string|null}} usuario
 * @returns {Promise<number>} id del usuario insertado
 */
async function insertar(usuario) {
  const {
    nombre,
    email,
    password,
    rol,
    idEspecialidad = null,
    registroProfesional = null,
    telefono = null,
  } = usuario;
  const [resultado] = await pool.execute(SQL_INSERTAR, [
    nombre,
    email,
    password,
    rol,
    idEspecialidad,
    registroProfesional,
    telefono,
  ]);
  return resultado.insertId;
}

/**
 * Consulta un usuario por su id (sin contrasena).
 * @param {number} idUsuario
 */
async function consultarPorId(idUsuario) {
  const [filas] = await pool.execute(SQL_CONSULTAR_POR_ID, [idUsuario]);
  return filas[0] || null;
}

/**
 * Consulta un usuario por su correo electronico (incluye la contrasena
 * cifrada, usado unicamente en el inicio de sesion).
 * @param {string} email
 */
async function consultarPorEmail(email) {
  const [filas] = await pool.execute(SQL_CONSULTAR_POR_EMAIL, [email]);
  return filas[0] || null;
}

/**
 * Retorna todos los usuarios registrados (sin contrasenas).
 */
async function consultarTodos() {
  const [filas] = await pool.execute(SQL_CONSULTAR_TODOS);
  return filas;
}

/**
 * Lista los medicos activos, opcionalmente filtrados por especialidad.
 * @param {number|null} idEspecialidad
 */
async function listarMedicos(idEspecialidad) {
  const [filas] = await pool.execute(SQL_LISTAR_MEDICOS, [
    idEspecialidad ?? null,
    idEspecialidad ?? null,
  ]);
  return filas;
}

/**
 * Actualiza los datos de un usuario.
 * @param {{idUsuario:number, nombre:string, email:string, rol:string,
 *          activo:boolean, idEspecialidad?:number|null,
 *          registroProfesional?:string|null, telefono?:string|null}} usuario
 * @returns {Promise<boolean>} true si se actualizo al menos una fila
 */
async function actualizar(usuario) {
  const {
    idUsuario,
    nombre,
    email,
    rol,
    activo,
    idEspecialidad = null,
    registroProfesional = null,
    telefono = null,
  } = usuario;
  const [resultado] = await pool.execute(SQL_ACTUALIZAR, [
    nombre,
    email,
    rol,
    activo,
    idEspecialidad,
    registroProfesional,
    telefono,
    idUsuario,
  ]);
  return resultado.affectedRows > 0;
}

/**
 * Actualiza la contrasena cifrada de un usuario.
 * @param {number} idUsuario
 * @param {string} passwordHash
 */
async function actualizarPassword(idUsuario, passwordHash) {
  const [resultado] = await pool.execute(SQL_ACTUALIZAR_PASSWORD, [passwordHash, idUsuario]);
  return resultado.affectedRows > 0;
}

/**
 * Elimina un usuario por su id.
 * @param {number} idUsuario
 * @returns {Promise<boolean>} true si se elimino al menos una fila
 */
async function eliminar(idUsuario) {
  const [resultado] = await pool.execute(SQL_ELIMINAR, [idUsuario]);
  return resultado.affectedRows > 0;
}

module.exports = {
  insertar,
  consultarPorId,
  consultarPorEmail,
  consultarTodos,
  listarMedicos,
  actualizar,
  actualizarPassword,
  eliminar,
};
