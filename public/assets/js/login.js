/* =========================================================
   Inicio de sesion.
   ========================================================= */

const formularioLogin = document.getElementById('form-login');
const mensajeLogin = document.getElementById('mensaje');

const PAGINA_POR_ROL = {
  paciente: 'mis-citas.html',
  medico: 'medico.html',
  administrador: 'admin.html',
};

formularioLogin.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarMensaje(mensajeLogin);

  const boton = formularioLogin.querySelector('button[type="submit"]');
  boton.disabled = true;
  boton.textContent = 'Ingresando...';

  try {
    const datos = await api('/usuarios/login', {
      metodo: 'POST',
      autenticado: false,
      cuerpo: {
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
      },
    });

    guardarSesion(datos.token, datos.usuario);

    const parametro = new URLSearchParams(window.location.search).get('redirigir');
    const destinoSeguro =
      parametro && /^[a-zA-Z0-9_-]+\.html(\?[^#]*)?$/.test(parametro) ? parametro : null;
    const destino = destinoSeguro || PAGINA_POR_ROL[datos.usuario.rol] || 'index.html';
    window.location.href = destino;
  } catch (error) {
    mostrarMensaje(mensajeLogin, error.message, 'error');
    boton.disabled = false;
    boton.textContent = 'Ingresar';
  }
});

pintarNavegacion();
