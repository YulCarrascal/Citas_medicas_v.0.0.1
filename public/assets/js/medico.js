/* =========================================================
   Panel del medico: agenda y bloques de disponibilidad.
   ========================================================= */

const sesionMedico = protegerPagina(['medico']);

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado'];

const agendaContenedor = document.getElementById('agenda');
const horariosContenedor = document.getElementById('horarios');
const mensajeMedico = document.getElementById('mensaje');
const formularioHorario = document.getElementById('form-horario');

/**
 * Carga las citas asignadas al medico autenticado.
 */
async function cargarAgenda() {
  try {
    const citas = await api(`/citas/agenda/${sesionMedico.usuario.id_usuario}`);

    if (!citas.length) {
      agendaContenedor.innerHTML =
        '<p class="texto-suave" style="padding: 1rem">No tiene citas asignadas.</p>';
      return;
    }

    agendaContenedor.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Fecha y hora</th>
            <th>Paciente</th>
            <th>Motivo</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${citas
            .map(
              (cita) => `
                <tr>
                  <td>${formatearFechaHora(cita.fecha_hora)}</td>
                  <td>${escaparHtml(cita.nombre_paciente)}</td>
                  <td>${escaparHtml(cita.motivo)}</td>
                  <td><span class="estado estado-${escaparHtml(cita.estado)}">${escaparHtml(cita.estado)}</span></td>
                </tr>
              `
            )
            .join('')}
        </tbody>
      </table>
    `;
  } catch (error) {
    agendaContenedor.innerHTML = '';
    mostrarMensaje(mensajeMedico, error.message, 'error');
  }
}

/**
 * Carga los bloques de disponibilidad del medico.
 */
async function cargarHorarios() {
  try {
    const horarios = await api(`/horarios/medico/${sesionMedico.usuario.id_usuario}`);

    if (!horarios.length) {
      horariosContenedor.innerHTML =
        '<p class="texto-suave" style="padding: 1rem">Aun no ha definido horarios.</p>';
      return;
    }

    horariosContenedor.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Dia</th>
            <th>Inicio</th>
            <th>Fin</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${horarios
            .map(
              (horario) => `
                <tr>
                  <td>${DIAS[horario.dia_semana] || horario.dia_semana}</td>
                  <td>${String(horario.hora_inicio).slice(0, 5)}</td>
                  <td>${String(horario.hora_fin).slice(0, 5)}</td>
                  <td>${horario.activo ? 'Activo' : 'Inactivo'}</td>
                  <td>
                    <button type="button" class="boton boton-peligro boton-pequeno"
                      data-eliminar="${horario.id_horario}">Eliminar</button>
                  </td>
                </tr>
              `
            )
            .join('')}
        </tbody>
      </table>
    `;

    horariosContenedor.querySelectorAll('[data-eliminar]').forEach((boton) => {
      boton.addEventListener('click', () => eliminarHorario(Number(boton.dataset.eliminar)));
    });
  } catch (error) {
    horariosContenedor.innerHTML = '';
    mostrarMensaje(mensajeMedico, error.message, 'error');
  }
}

async function eliminarHorario(idHorario) {
  if (!window.confirm('Desea eliminar este bloque de disponibilidad?')) return;
  try {
    await api(`/horarios/${idHorario}`, { metodo: 'DELETE' });
    mostrarMensaje(mensajeMedico, 'Bloque eliminado correctamente.', 'exito');
    await cargarHorarios();
  } catch (error) {
    mostrarMensaje(mensajeMedico, error.message, 'error');
  }
}

formularioHorario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarMensaje(mensajeMedico);

  const boton = formularioHorario.querySelector('button[type="submit"]');
  boton.disabled = true;

  try {
    await api('/horarios', {
      metodo: 'POST',
      cuerpo: {
        diaSemana: Number(document.getElementById('dia-semana').value),
        horaInicio: document.getElementById('hora-inicio').value,
        horaFin: document.getElementById('hora-fin').value,
      },
    });
    formularioHorario.reset();
    mostrarMensaje(mensajeMedico, 'Bloque agregado correctamente.', 'exito');
    await cargarHorarios();
  } catch (error) {
    mostrarMensaje(mensajeMedico, error.message, 'error');
  } finally {
    boton.disabled = false;
  }
});

if (sesionMedico) {
  pintarNavegacion();
  cargarAgenda();
  cargarHorarios();
}
