/* =========================================================
   Panel de administracion: medicos, especialidades,
   horarios y reportes.
   ========================================================= */

const sesionAdmin = protegerPagina(['administrador']);

const mensajeAdmin = document.getElementById('mensaje');
const resumenContenedor = document.getElementById('resumen');
const tablaMedicos = document.getElementById('tabla-medicos');
const tablaEspecialidades = document.getElementById('tabla-especialidades');
const selectEspecialidadMedico = document.getElementById('medico-especialidad');
const selectMedicoHorario = document.getElementById('medico-horario');
const tablaHorarios = document.getElementById('tabla-horarios');
const resultadoReporte = document.getElementById('resultado-reporte');

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado'];

let medicosCache = [];

async function cargarResumen() {
  try {
    const resumen = await api('/reportes/resumen');
    const porRol = new Map(resumen.porRol.map((fila) => [fila.rol, Number(fila.total)]));
    const porEstado = new Map(resumen.porEstado.map((fila) => [fila.estado, Number(fila.total)]));
    const totalCitas = resumen.porEstado.reduce((suma, fila) => suma + Number(fila.total), 0);

    const tarjetas = [
      ['Pacientes activos', porRol.get('paciente') || 0],
      ['Medicos activos', porRol.get('medico') || 0],
      ['Citas registradas', totalCitas],
      ['Citas agendadas', (porEstado.get('agendada') || 0) + (porEstado.get('reprogramada') || 0)],
      ['Citas canceladas', porEstado.get('cancelada') || 0],
      ['Citas atendidas', porEstado.get('atendida') || 0],
    ];

    resumenContenedor.innerHTML = tarjetas
      .map(
        ([titulo, valor]) => `
          <div class="tarjeta">
            <p class="texto-suave" style="margin: 0; font-size: 0.85rem">${titulo}</p>
            <h3 style="font-size: 1.8rem; margin: 0.2rem 0 0">${valor}</h3>
          </div>
        `
      )
      .join('');
  } catch (error) {
    resumenContenedor.innerHTML = '';
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  }
}

async function cargarEspecialidades() {
  try {
    const especialidades = await api('/especialidades', { autenticado: false });

    const seleccionActual = selectEspecialidadMedico.value;
    selectEspecialidadMedico.innerHTML =
      '<option value="">Seleccione</option>' +
      especialidades
        .map(
          (especialidad) =>
            `<option value="${especialidad.id_especialidad}">${escaparHtml(especialidad.nombre)}</option>`
        )
        .join('');
    selectEspecialidadMedico.value = seleccionActual;

    if (!especialidades.length) {
      tablaEspecialidades.innerHTML =
        '<p class="texto-suave" style="padding: 1rem">No hay especialidades registradas.</p>';
      return;
    }

    tablaEspecialidades.innerHTML = `
      <table>
        <thead><tr><th>Especialidad</th><th>Descripcion</th><th></th></tr></thead>
        <tbody>
          ${especialidades
            .map(
              (especialidad) => `
                <tr>
                  <td>${escaparHtml(especialidad.nombre)}</td>
                  <td>${escaparHtml(especialidad.descripcion || '-')}</td>
                  <td>
                    <button type="button" class="boton boton-peligro boton-pequeno"
                      data-eliminar-especialidad="${especialidad.id_especialidad}">Eliminar</button>
                  </td>
                </tr>
              `
            )
            .join('')}
        </tbody>
      </table>
    `;

    tablaEspecialidades
      .querySelectorAll('[data-eliminar-especialidad]')
      .forEach((boton) => {
        boton.addEventListener('click', () =>
          eliminarEspecialidad(Number(boton.dataset.eliminarEspecialidad))
        );
      });
  } catch (error) {
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  }
}

async function cargarMedicos() {
  try {
    const usuarios = await api('/usuarios');
    medicosCache = usuarios.filter((usuario) => usuario.rol === 'medico');

    const seleccionActual = selectMedicoHorario.value;
    selectMedicoHorario.innerHTML =
      '<option value="">Seleccione un medico</option>' +
      medicosCache
        .map(
          (medico) =>
            `<option value="${medico.id_usuario}">${escaparHtml(medico.nombre)} · ${escaparHtml(medico.especialidad || 'General')}</option>`
        )
        .join('');
    selectMedicoHorario.value = seleccionActual;

    if (!medicosCache.length) {
      tablaMedicos.innerHTML =
        '<p class="texto-suave" style="padding: 1rem">No hay medicos registrados.</p>';
      return;
    }

    tablaMedicos.innerHTML = `
      <table>
        <thead>
          <tr><th>Medico</th><th>Especialidad</th><th>Registro</th><th>Estado</th><th></th></tr>
        </thead>
        <tbody>
          ${medicosCache
            .map((medico) => {
              const activo = Boolean(Number(medico.activo));
              return `
                <tr>
                  <td>
                    <strong>${escaparHtml(medico.nombre)}</strong><br />
                    <span class="texto-suave" style="font-size: 0.8rem">${escaparHtml(medico.email)}</span>
                  </td>
                  <td>${escaparHtml(medico.especialidad || '-')}</td>
                  <td>${escaparHtml(medico.registro_profesional || '-')}</td>
                  <td>${activo ? 'Activo' : 'Inactivo'}</td>
                  <td>
                    <button type="button" class="boton boton-secundario boton-pequeno"
                      data-estado-medico="${medico.id_usuario}" data-activo="${activo}">
                      ${activo ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    tablaMedicos.querySelectorAll('[data-estado-medico]').forEach((boton) => {
      boton.addEventListener('click', () =>
        cambiarEstadoMedico(
          Number(boton.dataset.estadoMedico),
          boton.dataset.activo === 'true'
        )
      );
    });
  } catch (error) {
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  }
}

async function cambiarEstadoMedico(idUsuario, activoActual) {
  try {
    await api(`/usuarios/${idUsuario}`, {
      metodo: 'PUT',
      cuerpo: { activo: !activoActual },
    });
    mostrarMensaje(mensajeAdmin, 'Estado del medico actualizado.', 'exito');
    await cargarMedicos();
    await cargarResumen();
  } catch (error) {
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  }
}

async function eliminarEspecialidad(idEspecialidad) {
  if (!window.confirm('Desea eliminar esta especialidad?')) return;
  try {
    await api(`/especialidades/${idEspecialidad}`, { metodo: 'DELETE' });
    mostrarMensaje(mensajeAdmin, 'Especialidad eliminada.', 'exito');
    await cargarEspecialidades();
  } catch (error) {
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  }
}

async function cargarHorarios(idMedico) {
  if (!idMedico) {
    tablaHorarios.innerHTML =
      '<p class="texto-suave" style="padding: 1rem">Seleccione un medico.</p>';
    return;
  }

  try {
    const horarios = await api(`/horarios/medico/${idMedico}`);

    if (!horarios.length) {
      tablaHorarios.innerHTML =
        '<p class="texto-suave" style="padding: 1rem">El medico no tiene horarios definidos.</p>';
      return;
    }

    tablaHorarios.innerHTML = `
      <table>
        <thead><tr><th>Dia</th><th>Inicio</th><th>Fin</th><th></th></tr></thead>
        <tbody>
          ${horarios
            .map(
              (horario) => `
                <tr>
                  <td>${DIAS[horario.dia_semana] || horario.dia_semana}</td>
                  <td>${String(horario.hora_inicio).slice(0, 5)}</td>
                  <td>${String(horario.hora_fin).slice(0, 5)}</td>
                  <td>
                    <button type="button" class="boton boton-peligro boton-pequeno"
                      data-eliminar-horario="${horario.id_horario}">Eliminar</button>
                  </td>
                </tr>
              `
            )
            .join('')}
        </tbody>
      </table>
    `;

    tablaHorarios.querySelectorAll('[data-eliminar-horario]').forEach((boton) => {
      boton.addEventListener('click', () =>
        eliminarHorario(Number(boton.dataset.eliminarHorario), idMedico)
      );
    });
  } catch (error) {
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  }
}

async function eliminarHorario(idHorario, idMedico) {
  if (!window.confirm('Desea eliminar este bloque?')) return;
  try {
    await api(`/horarios/${idHorario}`, { metodo: 'DELETE' });
    mostrarMensaje(mensajeAdmin, 'Bloque eliminado.', 'exito');
    await cargarHorarios(idMedico);
  } catch (error) {
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  }
}

/* ---------- Formularios ---------- */

document.getElementById('form-medico').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarMensaje(mensajeAdmin);

  const boton = evento.target.querySelector('button[type="submit"]');
  boton.disabled = true;

  try {
    await api('/usuarios', {
      metodo: 'POST',
      cuerpo: {
        nombre: document.getElementById('medico-nombre').value.trim(),
        email: document.getElementById('medico-email').value.trim(),
        password: document.getElementById('medico-password').value,
        rol: 'medico',
        idEspecialidad: Number(selectEspecialidadMedico.value),
        registroProfesional: document.getElementById('medico-registro').value.trim(),
        telefono: document.getElementById('medico-telefono').value.trim(),
      },
    });
    evento.target.reset();
    mostrarMensaje(mensajeAdmin, 'Medico creado correctamente.', 'exito');
    await cargarMedicos();
    await cargarResumen();
  } catch (error) {
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  } finally {
    boton.disabled = false;
  }
});

document.getElementById('form-especialidad').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarMensaje(mensajeAdmin);

  const boton = evento.target.querySelector('button[type="submit"]');
  boton.disabled = true;

  try {
    await api('/especialidades', {
      metodo: 'POST',
      cuerpo: {
        nombre: document.getElementById('especialidad-nombre').value.trim(),
        descripcion: document.getElementById('especialidad-descripcion').value.trim(),
      },
    });
    evento.target.reset();
    mostrarMensaje(mensajeAdmin, 'Especialidad creada correctamente.', 'exito');
    await cargarEspecialidades();
  } catch (error) {
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  } finally {
    boton.disabled = false;
  }
});

document.getElementById('form-horario-admin').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarMensaje(mensajeAdmin);

  const idMedico = Number(selectMedicoHorario.value);
  if (!idMedico) {
    mostrarMensaje(mensajeAdmin, 'Seleccione un medico primero.', 'error');
    return;
  }

  const boton = evento.target.querySelector('button[type="submit"]');
  boton.disabled = true;

  try {
    await api('/horarios', {
      metodo: 'POST',
      cuerpo: {
        idMedico,
        diaSemana: Number(document.getElementById('admin-dia').value),
        horaInicio: document.getElementById('admin-hora-inicio').value,
        horaFin: document.getElementById('admin-hora-fin').value,
      },
    });
    evento.target.reset();
    mostrarMensaje(mensajeAdmin, 'Bloque agregado correctamente.', 'exito');
    await cargarHorarios(idMedico);
  } catch (error) {
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  } finally {
    boton.disabled = false;
  }
});

document.getElementById('form-reporte').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarMensaje(mensajeAdmin);

  const anio = Number(document.getElementById('reporte-anio').value);
  const mes = Number(document.getElementById('reporte-mes').value);

  try {
    const datos = await api(`/reportes/citas-mes?anio=${anio}&mes=${mes}`);
    resultadoReporte.innerHTML = `
      <div class="mensaje mensaje-exito" style="margin: 0">
        En ${String(datos.mes).padStart(2, '0')}/${datos.anio} se registraron
        <strong>${datos.totalCitas}</strong> citas.
      </div>
    `;
  } catch (error) {
    resultadoReporte.innerHTML = '';
    mostrarMensaje(mensajeAdmin, error.message, 'error');
  }
});

selectMedicoHorario.addEventListener('change', () => cargarHorarios(selectMedicoHorario.value));

/* ---------- Inicio ---------- */

async function iniciarPanel() {
  if (!sesionAdmin) return;
  pintarNavegacion();

  const hoy = new Date();
  document.getElementById('reporte-anio').value = hoy.getFullYear();
  document.getElementById('reporte-mes').value = hoy.getMonth() + 1;

  await Promise.all([cargarResumen(), cargarEspecialidades(), cargarMedicos()]);
}

iniciarPanel();
