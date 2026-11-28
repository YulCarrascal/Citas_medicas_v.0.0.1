/* =========================================================
   Pagina de inicio: catalogo de especialidades y medicos.
   ========================================================= */

const selectEspecialidad = document.getElementById('especialidad');
const listaMedicos = document.getElementById('lista-medicos');
const contenedorMensaje = document.getElementById('mensaje');
const formularioBusqueda = document.getElementById('form-busqueda');

/**
 * Carga el catalogo de especialidades en el selector.
 */
async function cargarEspecialidades() {
  try {
    const especialidades = await api('/especialidades', { autenticado: false });
    for (const especialidad of especialidades) {
      const opcion = document.createElement('option');
      opcion.value = especialidad.id_especialidad;
      opcion.textContent = especialidad.nombre;
      selectEspecialidad.appendChild(opcion);
    }
  } catch (error) {
    mostrarMensaje(contenedorMensaje, error.message, 'error');
  }
}

/**
 * Carga y pinta los medicos, opcionalmente filtrados por especialidad.
 */
async function cargarMedicos(idEspecialidad = '') {
  ocultarMensaje(contenedorMensaje);
  listaMedicos.innerHTML = '<p class="texto-suave">Cargando medicos...</p>';

  try {
    const consulta = idEspecialidad ? `?especialidad=${encodeURIComponent(idEspecialidad)}` : '';
    const medicos = await api(`/medicos${consulta}`, { autenticado: false });

    if (!medicos.length) {
      listaMedicos.innerHTML =
        '<p class="texto-suave">No hay medicos registrados para esa especialidad.</p>';
      return;
    }

    const sesion = obtenerSesion();
    listaMedicos.innerHTML = medicos
      .map((medico) => {
        let accion = '';
        if (!sesion) {
          const destino = encodeURIComponent(`agendar.html?medico=${medico.id_usuario}`);
          accion = `<a class="boton boton-primario" href="login.html?redirigir=${destino}">Agendar cita</a>`;
        } else if (sesion.usuario.rol === 'paciente') {
          accion = `<a class="boton boton-primario" href="agendar.html?medico=${medico.id_usuario}">Agendar cita</a>`;
        } else {
          accion =
            '<button class="boton boton-secundario" type="button" disabled>Agendamiento solo para pacientes</button>';
        }

        return `
          <article class="tarjeta medico-card">
            <div class="medico-cabecera">
              <div class="avatar">${escaparHtml(iniciales(medico.nombre))}</div>
              <div>
                <h3>Dr(a). ${escaparHtml(medico.nombre)}</h3>
                <span class="etiqueta">${escaparHtml(medico.especialidad || 'Sin especialidad')}</span>
              </div>
            </div>
            <p class="texto-suave" style="margin: 0">
              ${medico.registro_profesional ? `Registro: ${escaparHtml(medico.registro_profesional)}` : 'Medico registrado'}
            </p>
            ${accion}
          </article>
        `;
      })
      .join('');
  } catch (error) {
    listaMedicos.innerHTML = '';
    mostrarMensaje(contenedorMensaje, error.message, 'error');
  }
}

formularioBusqueda.addEventListener('submit', (evento) => {
  evento.preventDefault();
  cargarMedicos(selectEspecialidad.value);
});

pintarNavegacion();
cargarEspecialidades();
cargarMedicos();
