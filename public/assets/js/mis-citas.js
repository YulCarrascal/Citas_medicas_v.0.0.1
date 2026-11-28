/* =========================================================
   Gestion de citas del paciente.
   ========================================================= */

const sesionCitas = protegerPagina(['paciente']);

const contenedorCitas = document.getElementById('contenido-citas');
const mensajeCitas = document.getElementById('mensaje');

const modal = document.getElementById('modal-reprogramar');
const modalDetalle = document.getElementById('modal-detalle');
const mensajeModal = document.getElementById('mensaje-modal');
const formularioReprogramar = document.getElementById('form-reprogramar');
const nuevaFecha = document.getElementById('nueva-fecha');
const franjasModal = document.getElementById('franjas-modal');
const horaModal = document.getElementById('hora-modal');
const botonVerFranjas = document.getElementById('boton-ver-franjas');
const botonCerrarModal = document.getElementById('boton-cerrar-modal');

let citaEnEdicion = null;

/**
 * Indica si una cita aun se puede cancelar o reprogramar.
 */
function esGestionable(cita) {
  if (!['agendada', 'reprogramada'].includes(cita.estado)) return false;
  const momento = new Date(String(cita.fecha_hora).replace(' ', 'T')).getTime();
  return momento - Date.now() >= 2 * 60 * 60 * 1000;
}

/**
 * Carga y pinta las citas del paciente.
 */
async function cargarCitas() {
  ocultarMensaje(mensajeCitas);
  contenedorCitas.innerHTML = '<p class="texto-suave">Cargando citas...</p>';

  try {
    const citas = await api('/citas/mias');

    if (!citas.length) {
      contenedorCitas.innerHTML = `
        <div class="tarjeta texto-centrado">
          <p class="texto-suave">Aun no tiene citas registradas.</p>
          <a class="boton boton-primario" href="agendar.html">Agendar mi primera cita</a>
        </div>
      `;
      return;
    }

    const filas = citas
      .map((cita) => {
        const gestionable = esGestionable(cita);
        const acciones = gestionable
          ? `<button type="button" class="boton boton-secundario boton-pequeno" data-reprogramar="${cita.id_cita}">Reprogramar</button>
             <button type="button" class="boton boton-peligro boton-pequeno" data-cancelar="${cita.id_cita}">Cancelar</button>`
          : '<span class="texto-suave">-</span>';

        return `
          <tr>
            <td>${formatearFechaHora(cita.fecha_hora)}</td>
            <td>Dr(a). ${escaparHtml(cita.nombre_medico)}</td>
            <td>${escaparHtml(cita.especialidad_medico || '-')}</td>
            <td>${escaparHtml(cita.motivo)}</td>
            <td><span class="estado estado-${escaparHtml(cita.estado)}">${escaparHtml(cita.estado)}</span></td>
            <td>${acciones}</td>
          </tr>
        `;
      })
      .join('');

    contenedorCitas.innerHTML = `
      <div class="tabla-contenedor">
        <table>
          <thead>
            <tr>
              <th>Fecha y hora</th>
              <th>Medico</th>
              <th>Especialidad</th>
              <th>Motivo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    `;

    contenedorCitas.querySelectorAll('[data-cancelar]').forEach((boton) => {
      boton.addEventListener('click', () => cancelarCita(Number(boton.dataset.cancelar)));
    });

    contenedorCitas.querySelectorAll('[data-reprogramar]').forEach((boton) => {
      boton.addEventListener('click', () => abrirModal(Number(boton.dataset.reprogramar), citas));
    });
  } catch (error) {
    contenedorCitas.innerHTML = '';
    mostrarMensaje(mensajeCitas, error.message, 'error');
  }
}

async function cancelarCita(idCita) {
  if (!window.confirm('Desea cancelar esta cita?')) return;

  try {
    await api(`/citas/${idCita}/cancelar`, { metodo: 'PUT' });
    await cargarCitas();
    mostrarMensaje(mensajeCitas, 'Cita cancelada correctamente.', 'exito');
  } catch (error) {
    mostrarMensaje(mensajeCitas, error.message, 'error');
  }
}

function abrirModal(idCita, citas) {
  citaEnEdicion = citas.find((cita) => cita.id_cita === idCita);
  if (!citaEnEdicion) return;

  ocultarMensaje(mensajeModal);
  horaModal.value = '';
  franjasModal.innerHTML =
    '<p class="texto-suave" style="margin: 0">Consulte la disponibilidad para la nueva fecha.</p>';

  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  const dos = (n) => String(n).padStart(2, '0');
  nuevaFecha.min = fechaHoyISO();
  nuevaFecha.value = `${manana.getFullYear()}-${dos(manana.getMonth() + 1)}-${dos(manana.getDate())}`;

  modalDetalle.textContent = `Cita actual: ${formatearFechaHora(citaEnEdicion.fecha_hora)} con Dr(a). ${citaEnEdicion.nombre_medico}`;
  modal.classList.remove('oculto');
}

function cerrarModal() {
  modal.classList.add('oculto');
  citaEnEdicion = null;
}

async function cargarFranjasModal() {
  if (!citaEnEdicion) return;
  ocultarMensaje(mensajeModal);
  horaModal.value = '';
  franjasModal.innerHTML = '<p class="texto-suave" style="margin: 0">Consultando...</p>';

  try {
    const datos = await api(
      `/medicos/${citaEnEdicion.id_medico}/disponibilidad?fecha=${encodeURIComponent(nuevaFecha.value)}`,
      { autenticado: false }
    );

    if (!datos.franjas.length) {
      franjasModal.innerHTML =
        '<p class="texto-suave" style="margin: 0">No hay franjas disponibles para esa fecha.</p>';
      return;
    }

    franjasModal.innerHTML = datos.franjas
      .map(
        (hora) =>
          `<button type="button" class="franja" data-hora="${escaparHtml(hora)}">${escaparHtml(hora)}</button>`
      )
      .join('');

    franjasModal.querySelectorAll('.franja').forEach((boton) => {
      boton.addEventListener('click', () => {
        franjasModal
          .querySelectorAll('.franja')
          .forEach((otro) => otro.classList.remove('seleccionada'));
        boton.classList.add('seleccionada');
        horaModal.value = boton.dataset.hora;
      });
    });
  } catch (error) {
    franjasModal.innerHTML = '';
    mostrarMensaje(mensajeModal, error.message, 'error');
  }
}

formularioReprogramar.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarMensaje(mensajeModal);

  if (!horaModal.value) {
    mostrarMensaje(mensajeModal, 'Seleccione una franja disponible', 'error');
    return;
  }

  const boton = formularioReprogramar.querySelector('button[type="submit"]');
  boton.disabled = true;
  boton.textContent = 'Guardando...';

  try {
    await api(`/citas/${citaEnEdicion.id_cita}/reprogramar`, {
      metodo: 'PUT',
      cuerpo: { nuevaFecha: `${nuevaFecha.value} ${horaModal.value}:00` },
    });

    cerrarModal();
    await cargarCitas();
    mostrarMensaje(mensajeCitas, 'Cita reprogramada correctamente.', 'exito');
  } catch (error) {
    mostrarMensaje(mensajeModal, error.message, 'error');
  } finally {
    boton.disabled = false;
    boton.textContent = 'Guardar cambio';
  }
});

botonVerFranjas.addEventListener('click', cargarFranjasModal);
botonCerrarModal.addEventListener('click', cerrarModal);
modal.addEventListener('click', (evento) => {
  if (evento.target === modal) cerrarModal();
});

if (sesionCitas) {
  pintarNavegacion();
  cargarCitas();
}
