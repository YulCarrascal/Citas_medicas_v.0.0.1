/* =========================================================
   Utilidades de sesion y navegacion.
   ========================================================= */

/**
 * Protege una pagina: exige sesion y, opcionalmente, roles.
 * Si no hay sesion redirige al login conservando el destino.
 * @param {string[]|null} rolesPermitidos
 * @returns {object|null} sesion activa
 */
function protegerPagina(rolesPermitidos = null) {
  const sesion = obtenerSesion();

  if (!sesion) {
    const pagina = window.location.pathname.split('/').pop() || 'index.html';
    const destino = encodeURIComponent(pagina + window.location.search);
    window.location.href = `login.html?redirigir=${destino}`;
    return null;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(sesion.usuario.rol)) {
    window.location.href = 'index.html';
    return null;
  }

  return sesion;
}

/**
 * Pinta los enlaces de navegacion segun el rol del usuario.
 */
function pintarNavegacion() {
  const contenedor = document.getElementById('nav-enlaces');
  if (!contenedor) return;

  const sesion = obtenerSesion();
  const enlaces = ['<a href="index.html">Inicio</a>'];

  if (!sesion) {
    enlaces.push('<a href="login.html">Iniciar sesion</a>');
    enlaces.push('<a class="boton boton-primario boton-pequeno" href="registro.html">Registrarse</a>');
  } else {
    const usuario = sesion.usuario;
    if (usuario.rol === 'paciente') {
      enlaces.push('<a href="mis-citas.html">Mis citas</a>');
    } else if (usuario.rol === 'medico') {
      enlaces.push('<a href="medico.html">Mi agenda</a>');
    } else if (usuario.rol === 'administrador') {
      enlaces.push('<a href="admin.html">Administracion</a>');
    }
    enlaces.push(
      `<span class="usuario-nav">${escaparHtml(usuario.nombre)} · ${escaparHtml(usuario.rol)}</span>`
    );
    enlaces.push('<button type="button" id="btn-salir">Salir</button>');
  }

  contenedor.innerHTML = enlaces.join('');
  const botonSalir = document.getElementById('btn-salir');
  if (botonSalir) {
    botonSalir.addEventListener('click', () => cerrarSesion('index.html'));
  }
}
