/**
 * Controlador de Medicos.
 * Expone el catalogo de medicos y su disponibilidad para el paciente.
 */

const usuarioRepositorio = require('../repositorios/usuarioRepositorio');
const disponibilidadServicio = require('../servicios/disponibilidadServicio');

/**
 * GET /api/medicos?especialidad={id}
 * Lista los medicos activos, opcionalmente filtrados por especialidad.
 */
async function listarMedicos(req, res, next) {
  try {
    const idEspecialidad = req.query.especialidad ? Number(req.query.especialidad) : null;
    const medicos = await usuarioRepositorio.listarMedicos(idEspecialidad);
    return res.status(200).json(medicos);
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/medicos/:id/disponibilidad?fecha=YYYY-MM-DD
 * Retorna las franjas libres del medico en la fecha indicada.
 * Si no se envia fecha, se usa la fecha de hoy.
 */
async function consultarDisponibilidad(req, res, next) {
  try {
    const idMedico = Number(req.params.id);
    const fecha = req.query.fecha || disponibilidadServicio.fechaHoy();

    const medico = await usuarioRepositorio.consultarPorId(idMedico);
    if (!medico || medico.rol !== 'medico' || !medico.activo) {
      return res.status(404).json({ mensaje: 'Medico no encontrado o inactivo' });
    }

    const disponibilidad = await disponibilidadServicio.calcularDisponibilidad(idMedico, fecha);
    return res.status(200).json({ medico, ...disponibilidad });
  } catch (error) {
    if (error.status === 400) {
      return res.status(400).json({ mensaje: error.message });
    }
    return next(error);
  }
}

module.exports = { listarMedicos, consultarDisponibilidad };
