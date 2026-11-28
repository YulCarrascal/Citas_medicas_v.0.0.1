/* =========================================================
   Cliente de la API y utilidades compartidas.
   ========================================================= */

const API_URL = '/api';
const CLAVE_SESION = 'citasMedicasSesion';

/**
 * Guarda el token y los datos del usuario en el almacenamiento local.
 */
function guardarSesion(token, usuario) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify({ token, usuario }));
}

/**
 * Retorna la sesion guardada o null.
 */
function obtenerSesion() {
  try {
    const crudo = localStorage.getItem(CLAVE_SESION);
    if (!crudo) return null;
    const sesion = JSON.parse(crudo);
    return sesion && sesion.token ? sesion : null;
  } catch (error) {
    return null;
  }
}

/**
 * Elimina la sesion y redirige al inicio de sesion.
 */
function cerrarSesion(destino = 'login.html') {
  localStorage.removeItem(CLAVE_SESION);
  window.location.href = destino;
}

/**
 * Escapa texto para insertarlo con seguridad en HTML.
 */
function escaparHtml(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formatea 'YYYY-MM-DD HH:mm:ss' como 'DD/MM/YYYY HH:mm'.
 */
function formatearFechaHora(valor) {
  if (!valor) return '';
  const texto = String(valor);
  const [fecha, hora = ''] = texto.split(' ');
  const partes = fecha.split('-');
  if (partes.length !== 3) return texto;
  return `${partes[2]}/${partes[1]}/${partes[0]} ${hora.slice(0, 5)}`;
}

/**
 * Retorna la fecha de hoy en formato 'YYYY-MM-DD' (hora local).
 */
function fechaHoyISO() {
  const ahora = new Date();
  const dos = (n) => String(n).padStart(2, '0');
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
}

/**
 * Realiza una peticion a la API.
 * @param {string} ruta ruta relativa, por ejemplo '/medicos'
 * @param {{metodo?:string, cuerpo?:object, autenticado?:boolean}} opciones
 */
async function api(ruta, opciones = {}) {
  const { metodo = 'GET', cuerpo = null, autenticado = true } = opciones;
  const cabeceras = {};

  if (cuerpo !== null) {
    cabeceras['Content-Type'] = 'application/json';
  }

  const sesion = obtenerSesion();
  if (autenticado && sesion) {
    cabeceras.Authorization = `Bearer ${sesion.token}`;
  }

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo !== null ? JSON.stringify(cuerpo) : undefined,
    });
  } catch (error) {
    throw new Error('No fue posible conectar con el servidor. Verifique su conexion.');
  }

  let datos = null;
  try {
    datos = await respuesta.json();
  } catch (error) {
    datos = null;
  }

  if (respuesta.status === 401 && autenticado) {
    cerrarSesion();
    throw new Error('Su sesion expiro. Inicie sesion nuevamente.');
  }

  if (!respuesta.ok) {
    throw new Error((datos && datos.mensaje) || 'Ocurrio un error al procesar la solicitud');
  }

  return datos;
}

/**
 * Muestra un mensaje dentro de un contenedor.
 */
function mostrarMensaje(contenedor, texto, tipo = 'error') {
  if (!contenedor) return;
  contenedor.className = `mensaje mensaje-${tipo}`;
  contenedor.textContent = texto;
  contenedor.classList.remove('oculto');
}

/**
 * Oculta un contenedor de mensajes.
 */
function ocultarMensaje(contenedor) {
  if (!contenedor) return;
  contenedor.textContent = '';
  contenedor.classList.add('oculto');
}

/**
 * Iniciales de un nombre para el avatar.
 */
function iniciales(nombre) {
  return String(nombre || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');
}
