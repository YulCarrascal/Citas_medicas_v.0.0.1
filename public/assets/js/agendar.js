/* =========================================================
   Agendamiento de citas (rol paciente).
   ========================================================= */

const sesionAgendar = protegerPagina(['paciente']);

const formularioCita = document.getElementById('form-cita');
const selectMedico = document.getElementById('medico');
const campoFecha = document.getElementById('fecha');
const contenedorFranjas = document.getElementById('franjas');
const horaSeleccionada = document.getElementById('hora-seleccionada');
const mensajeAgendar = document.getElementById('mensaje');
const botonDisponibilidad = document.getElementById('boton-disponibilidad');

/**
 * Fecha de manana en formato YYYY-MM-DD.
 */
function fechaMananaISO() {
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  const dos = (n) => String(n).padStart(2, '0');
  return `${manana.getFullYear()}-${dos(manana.getMonth() + 1)}-${dos(manana.getDate())}`;
}

async function cargarMedicos() {
  const medicos = await api('/medicos', { autenticado: false });
  selectMedico.innerHTML = '<option value="">Seleccione un medico</option>';
  for (const medico of medicos) {
    const opcion = document.createElement('option');
    opcion.value = medico.id_usuario;
    opcion.textContent = `Dr(a). ${medico.nombre} · ${medico.especialidad || 'General'}`;
    selectMedico.appendChild(opcion);
  }
}

async function cargarDisponibilidad() {
  ocultarMensaje(mensajeAgendar);
  const idMedico = selectMedico.value;
  const fecha = campoFecha.value;

  horaSeleccionada.value = '';
  contenedorFranjas.innerHTML = '';

  if (!idMedico || !fecha) {
    contenedorFranjas.innerHTML =
      '<p class="texto-suave" style="margin: 0">Seleccione un medico y una fecha.</p>';
    return;
  }

  contenedorFranjas.innerHTML = '<p class="texto-suave" style="margin: 0">Consultando...</p>';

  try {
    const datos = await api(
      `/medicos/${idMedico}/disponibilidad?fecha=${encodeURIComponent(fecha)}`,
      { autenticado: false }
    );

    if (!datos.franjas.length) {
      contenedorFranjas.innerHTML =
        '<p class="texto-suave" style="margin: 0">No hay franjas disponibles para esa fecha.</p>';
      return;
    }

    contenedorFranjas.innerHTML = datos.franjas
      .map(
        (hora) =>
          `<button type="button" class="franja" data-hora="${escaparHtml(hora)}">${escaparHtml(hora)}</button>`
      )
      .join('');

    contenedorFranjas.querySelectorAll('.franja').forEach((boton) => {
      boton.addEventListener('click', () => {
        contenedorFranjas
          .querySelectorAll('.franja')
          .forEach((otro) => otro.classList.remove('seleccionada'));
        boton.classList.add('seleccionada');
        horaSeleccionada.value = boton.dataset.hora;
      });
    });
  } catch (error) {
    contenedorFranjas.innerHTML = '';
    mostrarMensaje(mensajeAgendar, error.message, 'error');
  }
}

formularioCita.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarMensaje(mensajeAgendar);

  if (!horaSeleccionada.value) {
    mostrarMensaje(mensajeAgendar, 'Seleccione una franja disponible', 'error');
    return;
  }

  const boton = document.getElementById('boton-confirmar');
  boton.disabled = true;
  boton.textContent = 'Confirmando...';

  try {
    await api('/citas', {
      metodo: 'POST',
      cuerpo: {
        idMedico: Number(selectMedico.value),
        fechaHora: `${campoFecha.value} ${horaSeleccionada.value}:00`,
        motivo: document.getElementById('motivo').value.trim(),
      },
    });

    mostrarMensaje(
      mensajeAgendar,
      'Cita agendada correctamente. Redirigiendo a sus citas...',
      'exito'
    );
    setTimeout(() => {
      window.location.href = 'mis-citas.html';
    }, 1300);
  } catch (error) {
    mostrarMensaje(mensajeAgendar, error.message, 'error');
    boton.disabled = false;
    boton.textContent = 'Confirmar cita';
  }
});

botonDisponibilidad.addEventListener('click', cargarDisponibilidad);
selectMedico.addEventListener('change', () => {
  horaSeleccionada.value = '';
  if (campoFecha.value) cargarDisponibilidad();
});

async function iniciarPagina() {
  if (!sesionAgendar) return;
  pintarNavegacion();

  campoFecha.min = fechaHoyISO();
  campoFecha.value = fechaMananaISO();

  try {
    await cargarMedicos();

    const idMedico = new URLSearchParams(window.location.search).get('medico');
    if (idMedico) {
      selectMedico.value = idMedico;
      if (selectMedico.value) {
        await cargarDisponibilidad();
      }
    }
  } catch (error) {
    mostrarMensaje(mensajeAgendar, error.message, 'error');
  }
}

iniciarPagina();
