/**
 * Controlador de Cita.
 * Orquesta las peticiones HTTP relacionadas con citas medicas:
 * solicitud, consulta de agenda, reprogramacion, cancelacion,
 * eliminacion y reportes.
 *
 * Reglas de negocio aplicadas en el servidor:
 * - Solo un paciente puede solicitar una cita, y siempre a su nombre.
 * - La franja debe pertenecer al horario del medico y estar libre.
 * - No se permiten citas en el pasado.
 * - Cancelar o reprogramar exige al menos 2 horas de anticipacion.
 * - El indice unico de la base de datos refuerza la no duplicacion.
 */

const citaRepositorio = require('../repositorios/citaRepositorio');
const usuarioRepositorio = require('../repositorios/usuarioRepositorio');
const servicioNotificaciones = require('../servicios/servicioNotificaciones');
const disponibilidadServicio = require('../servicios/disponibilidadServicio');

/**
 * Normaliza una fecha y hora a 'YYYY-MM-DD HH:mm:ss'.
 * @param {string} fechaHora
 */
function normalizarFechaHora(fechaHora) {
  return `${String(fechaHora).slice(0, 10)} ${String(fechaHora).slice(11, 16)}:00`;
}

/**
 * Indica si el usuario autenticado puede gestionar una cita.
 * @param {{id_paciente:number}} cita
 * @param {{idUsuario:number, rol:string}} usuario
 */
function puedeGestionarCita(cita, usuario) {
  return usuario.rol === 'administrador' || cita.id_paciente === usuario.idUsuario;
}

/**
 * POST /api/citas
 * Solicita (crea) una nueva cita medica. Solo rol paciente.
 */
async function solicitarCita(req, res, next) {
  try {
    const { idMedico, fechaHora, motivo } = req.body;

    if (!idMedico || !fechaHora || !motivo) {
      return res
        .status(400)
        .json({ mensaje: 'idMedico, fechaHora y motivo son obligatorios' });
    }
    if (String(motivo).length > 255) {
      return res.status(400).json({ mensaje: 'El motivo no puede superar 255 caracteres' });
    }

    const medico = await usuarioRepositorio.consultarPorId(Number(idMedico));
    if (!medico || medico.rol !== 'medico' || !medico.activo) {
      return res.status(404).json({ mensaje: 'Medico no encontrado o inactivo' });
    }

    const fechaNormalizada = normalizarFechaHora(fechaHora);
    const validacion = await disponibilidadServicio.validarFranja(
      Number(idMedico),
      fechaNormalizada
    );
    if (!validacion.valida) {
      return res.status(409).json({ mensaje: validacion.mensaje });
    }

    const idCita = await citaRepositorio.insertar({
      idPaciente: req.usuario.idUsuario,
      idMedico: Number(idMedico),
      fechaHora: fechaNormalizada,
      motivo,
    });

    servicioNotificaciones.enviarNotificacion(
      'SMS',
      `Cita agendada para ${fechaNormalizada}`,
      String(req.usuario.idUsuario)
    );

    return res.status(201).json({ mensaje: 'Cita solicitada exitosamente', idCita });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Esa franja ya fue reservada por otro paciente' });
    }
    return next(error);
  }
}

/**
 * GET /api/citas/:id
 * Consulta el detalle de una cita.
 */
async function consultarCita(req, res, next) {
  try {
    const idCita = Number(req.params.id);
    const cita = await citaRepositorio.consultarPorId(idCita);

    if (!cita) {
      return res.status(404).json({ mensaje: 'Cita no encontrada' });
    }

    const autorizado =
      req.usuario.rol === 'administrador' ||
      cita.id_paciente === req.usuario.idUsuario ||
      cita.id_medico === req.usuario.idUsuario;
    if (!autorizado) {
      return res.status(403).json({ mensaje: 'No tiene permisos para consultar esta cita' });
    }

    return res.status(200).json(cita);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/citas/mias
 * Retorna las citas del paciente autenticado.
 */
async function consultarMisCitas(req, res, next) {
  try {
    const citas = await citaRepositorio.consultarAgendaPorUsuario(
      req.usuario.idUsuario,
      'paciente'
    );
    return res.status(200).json(citas);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/citas/agenda/:idUsuario
 * Consulta la agenda de un paciente o medico. Cada usuario solo puede
 * ver su propia agenda; el administrador puede ver cualquiera.
 */
async function consultarAgenda(req, res, next) {
  try {
    const idUsuario = Number(req.params.idUsuario);
    const esAdmin = req.usuario.rol === 'administrador';

    if (!esAdmin && req.usuario.idUsuario !== idUsuario) {
      return res.status(403).json({ mensaje: 'No tiene permisos para consultar esta agenda' });
    }

    const usuario = await usuarioRepositorio.consultarPorId(idUsuario);
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    const rol = usuario.rol === 'medico' ? 'medico' : 'paciente';
    const citas = await citaRepositorio.consultarAgendaPorUsuario(idUsuario, rol);
    return res.status(200).json(citas);
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/citas/:id/reprogramar
 * Reprograma una cita a una nueva fecha y hora.
 */
async function reprogramarCita(req, res, next) {
  try {
    const idCita = Number(req.params.id);
    const { nuevaFecha } = req.body;

    if (!nuevaFecha) {
      return res.status(400).json({ mensaje: 'nuevaFecha es obligatoria' });
    }

    const cita = await citaRepositorio.consultarPorId(idCita);
    if (!cita) {
      return res.status(404).json({ mensaje: 'Cita no encontrada' });
    }
    if (!puedeGestionarCita(cita, req.usuario)) {
      return res.status(403).json({ mensaje: 'No tiene permisos para reprogramar esta cita' });
    }
    if (!['agendada', 'reprogramada'].includes(cita.estado)) {
      return res.status(409).json({ mensaje: 'La cita ya no se puede reprogramar' });
    }
    if (!disponibilidadServicio.cumpleAnticipacionMinima(cita.fecha_hora)) {
      return res
        .status(409)
        .json({ mensaje: 'Solo se puede reprogramar con al menos 2 horas de anticipacion' });
    }

    const fechaNormalizada = normalizarFechaHora(nuevaFecha);
    const validacion = await disponibilidadServicio.validarFranja(
      cita.id_medico,
      fechaNormalizada,
      idCita
    );
    if (!validacion.valida) {
      return res.status(409).json({ mensaje: validacion.mensaje });
    }

    await citaRepositorio.reprogramar(idCita, fechaNormalizada);
    servicioNotificaciones.enviarNotificacion(
      'SMS',
      `Su cita fue reprogramada para ${fechaNormalizada}`,
      `cita-${idCita}`
    );

    return res.status(200).json({ mensaje: 'Cita reprogramada exitosamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Esa franja ya fue reservada por otro paciente' });
    }
    return next(error);
  }
}

/**
 * PUT /api/citas/:id/cancelar
 * Cancela una cita (no la elimina, cambia su estado).
 */
async function cancelarCita(req, res, next) {
  try {
    const idCita = Number(req.params.id);
    const cita = await citaRepositorio.consultarPorId(idCita);

    if (!cita) {
      return res.status(404).json({ mensaje: 'Cita no encontrada' });
    }
    if (!puedeGestionarCita(cita, req.usuario)) {
      return res.status(403).json({ mensaje: 'No tiene permisos para cancelar esta cita' });
    }
    if (!['agendada', 'reprogramada'].includes(cita.estado)) {
      return res.status(409).json({ mensaje: 'La cita ya no se puede cancelar' });
    }
    if (!disponibilidadServicio.cumpleAnticipacionMinima(cita.fecha_hora)) {
      return res
        .status(409)
        .json({ mensaje: 'Solo se puede cancelar con al menos 2 horas de anticipacion' });
    }

    await citaRepositorio.cancelar(idCita);
    servicioNotificaciones.enviarNotificacion('SMS', 'Su cita ha sido cancelada', `cita-${idCita}`);

    return res.status(200).json({ mensaje: 'Cita cancelada exitosamente' });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/citas/:id
 * Elimina definitivamente una cita (solo administrador).
 */
async function eliminarCita(req, res, next) {
  try {
    const idCita = Number(req.params.id);
    const eliminado = await citaRepositorio.eliminar(idCita);

    if (!eliminado) {
      return res.status(404).json({ mensaje: 'Cita no encontrada' });
    }
    return res.status(200).json({ mensaje: 'Cita eliminada exitosamente' });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/reportes/citas-mes?anio=2026&mes=8
 * Genera un reporte con el total de citas agendadas en un mes.
 */
async function reporteCitasPorMes(req, res, next) {
  try {
    const anio = Number(req.query.anio);
    const mes = Number(req.query.mes);

    if (!anio || !mes || mes < 1 || mes > 12) {
      return res
        .status(400)
        .json({ mensaje: 'anio y mes son obligatorios; mes debe estar entre 1 y 12' });
    }

    const total = await citaRepositorio.contarCitasPorMes(anio, mes);
    return res.status(200).json({ anio, mes, totalCitas: total });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/reportes/resumen
 * Totales por estado de cita y por rol (panel del administrador).
 */
async function resumenGeneral(req, res, next) {
  try {
    const resumen = await citaRepositorio.obtenerResumen();
    return res.status(200).json(resumen);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  solicitarCita,
  consultarCita,
  consultarMisCitas,
  consultarAgenda,
  reprogramarCita,
  cancelarCita,
  eliminarCita,
  reporteCitasPorMes,
  resumenGeneral,
};
