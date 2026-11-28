/**
 * Controlador de Horarios.
 * El medico administra sus propios bloques de disponibilidad; el
 * administrador puede gestionar los de cualquier medico.
 */

const horarioRepositorio = require('../repositorios/horarioRepositorio');
const usuarioRepositorio = require('../repositorios/usuarioRepositorio');

const HORA_VALIDA = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

/**
 * Valida los datos de un bloque horario.
 * @param {{diaSemana:number, horaInicio:string, horaFin:string}} horario
 */
function validarHorario({ diaSemana, horaInicio, horaFin }) {
  const dia = Number(diaSemana);
  if (
    diaSemana === undefined ||
    diaSemana === null ||
    diaSemana === '' ||
    !Number.isInteger(dia)
  ) {
    return 'El dia de la semana es obligatorio (0 = domingo ... 6 = sabado)';
  }
  if (dia < 0 || dia > 6) {
    return 'El dia de la semana debe estar entre 0 y 6';
  }
  if (!HORA_VALIDA.test(horaInicio) || !HORA_VALIDA.test(horaFin)) {
    return 'Las horas deben tener el formato HH:mm';
  }
  if (horaFin <= horaInicio) {
    return 'La hora final debe ser posterior a la hora inicial';
  }
  return null;
}

/**
 * Verifica que el usuario pueda gestionar los horarios del medico.
 * @param {import('express').Request} req
 * @param {number} idMedico
 */
function puedeGestionar(req, idMedico) {
  return req.usuario.rol === 'administrador' || req.usuario.idUsuario === idMedico;
}

/**
 * GET /api/horarios/medico/:idMedico
 * Lista los bloques de un medico.
 */
async function listarHorarios(req, res, next) {
  try {
    const idMedico = Number(req.params.idMedico);
    if (!puedeGestionar(req, idMedico)) {
      return res.status(403).json({ mensaje: 'No tiene permisos para ver estos horarios' });
    }
    const horarios = await horarioRepositorio.listarPorMedico(idMedico);
    return res.status(200).json(horarios);
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/horarios
 * Crea un bloque de disponibilidad.
 */
async function crearHorario(req, res, next) {
  try {
    const esAdmin = req.usuario.rol === 'administrador';
    const idMedico = esAdmin ? Number(req.body.idMedico) : req.usuario.idUsuario;

    if (!idMedico) {
      return res.status(400).json({ mensaje: 'idMedico es obligatorio' });
    }
    if (!puedeGestionar(req, idMedico)) {
      return res.status(403).json({ mensaje: 'No tiene permisos para crear horarios de otro medico' });
    }

    const medico = await usuarioRepositorio.consultarPorId(idMedico);
    if (!medico || medico.rol !== 'medico') {
      return res.status(404).json({ mensaje: 'Medico no encontrado' });
    }

    const { diaSemana, horaInicio, horaFin } = req.body;
    const errorValidacion = validarHorario({ diaSemana, horaInicio, horaFin });
    if (errorValidacion) {
      return res.status(400).json({ mensaje: errorValidacion });
    }

    const idHorario = await horarioRepositorio.insertar({
      idMedico,
      diaSemana: Number(diaSemana),
      horaInicio,
      horaFin,
    });
    return res.status(201).json({ mensaje: 'Horario creado exitosamente', idHorario });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/horarios/:id
 * Actualiza un bloque de disponibilidad.
 */
async function actualizarHorario(req, res, next) {
  try {
    const idHorario = Number(req.params.id);
    const horario = await horarioRepositorio.consultarPorId(idHorario);
    if (!horario) {
      return res.status(404).json({ mensaje: 'Horario no encontrado' });
    }
    if (!puedeGestionar(req, horario.id_medico)) {
      return res.status(403).json({ mensaje: 'No tiene permisos para editar este horario' });
    }

    const { diaSemana, horaInicio, horaFin, activo } = req.body;
    const errorValidacion = validarHorario({ diaSemana, horaInicio, horaFin });
    if (errorValidacion) {
      return res.status(400).json({ mensaje: errorValidacion });
    }

    const actualizado = await horarioRepositorio.actualizar({
      idHorario,
      diaSemana: Number(diaSemana),
      horaInicio,
      horaFin,
      activo: activo !== undefined ? [true, 'true', 1, '1'].includes(activo) : true,
    });
    if (!actualizado) {
      return res.status(404).json({ mensaje: 'Horario no encontrado' });
    }
    return res.status(200).json({ mensaje: 'Horario actualizado exitosamente' });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/horarios/:id
 * Elimina un bloque de disponibilidad.
 */
async function eliminarHorario(req, res, next) {
  try {
    const idHorario = Number(req.params.id);
    const horario = await horarioRepositorio.consultarPorId(idHorario);
    if (!horario) {
      return res.status(404).json({ mensaje: 'Horario no encontrado' });
    }
    if (!puedeGestionar(req, horario.id_medico)) {
      return res.status(403).json({ mensaje: 'No tiene permisos para eliminar este horario' });
    }

    await horarioRepositorio.eliminar(idHorario);
    return res.status(200).json({ mensaje: 'Horario eliminado exitosamente' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listarHorarios,
  crearHorario,
  actualizarHorario,
  eliminarHorario,
};
