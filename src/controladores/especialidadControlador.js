/**
 * Controlador de Especialidad.
 * El listado es publico; la administracion requiere rol administrador.
 */

const especialidadRepositorio = require('../repositorios/especialidadRepositorio');

async function listarEspecialidades(req, res, next) {
  try {
    const especialidades = await especialidadRepositorio.listar();
    return res.status(200).json(especialidades);
  } catch (error) {
    return next(error);
  }
}

async function crearEspecialidad(req, res, next) {
  try {
    const { nombre, descripcion } = req.body;
    if (!nombre) {
      return res.status(400).json({ mensaje: 'El nombre es obligatorio' });
    }
    const idEspecialidad = await especialidadRepositorio.insertar({ nombre, descripcion });
    return res.status(201).json({ mensaje: 'Especialidad creada exitosamente', idEspecialidad });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'La especialidad ya existe' });
    }
    return next(error);
  }
}

async function actualizarEspecialidad(req, res, next) {
  try {
    const idEspecialidad = Number(req.params.id);
    const { nombre, descripcion } = req.body;
    if (!nombre) {
      return res.status(400).json({ mensaje: 'El nombre es obligatorio' });
    }
    const actualizado = await especialidadRepositorio.actualizar({
      idEspecialidad,
      nombre,
      descripcion,
    });
    if (!actualizado) {
      return res.status(404).json({ mensaje: 'Especialidad no encontrada' });
    }
    return res.status(200).json({ mensaje: 'Especialidad actualizada exitosamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'La especialidad ya existe' });
    }
    return next(error);
  }
}

async function eliminarEspecialidad(req, res, next) {
  try {
    const idEspecialidad = Number(req.params.id);
    const eliminado = await especialidadRepositorio.eliminar(idEspecialidad);
    if (!eliminado) {
      return res.status(404).json({ mensaje: 'Especialidad no encontrada' });
    }
    return res.status(200).json({ mensaje: 'Especialidad eliminada exitosamente' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res
        .status(409)
        .json({ mensaje: 'No se puede eliminar: tiene medicos u horarios asociados' });
    }
    return next(error);
  }
}

module.exports = {
  listarEspecialidades,
  crearEspecialidad,
  actualizarEspecialidad,
  eliminarEspecialidad,
};
