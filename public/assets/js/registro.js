/* =========================================================
   Registro publico de pacientes.
   ========================================================= */

const formularioRegistro = document.getElementById('form-registro');
const mensajeRegistro = document.getElementById('mensaje');

formularioRegistro.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarMensaje(mensajeRegistro);

  const password = document.getElementById('password').value;
  const confirmar = document.getElementById('confirmar').value;

  if (password !== confirmar) {
    mostrarMensaje(mensajeRegistro, 'Las contrasenas no coinciden', 'error');
    return;
  }

  const boton = formularioRegistro.querySelector('button[type="submit"]');
  boton.disabled = true;
  boton.textContent = 'Registrando...';

  try {
    await api('/usuarios', {
      metodo: 'POST',
      autenticado: false,
      cuerpo: {
        nombre: document.getElementById('nombre').value.trim(),
        email: document.getElementById('email').value.trim(),
        telefono: document.getElementById('telefono').value.trim(),
        password,
      },
    });

    mostrarMensaje(
      mensajeRegistro,
      'Registro exitoso. Redirigiendo al inicio de sesion...',
      'exito'
    );
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
  } catch (error) {
    mostrarMensaje(mensajeRegistro, error.message, 'error');
    boton.disabled = false;
    boton.textContent = 'Registrarme';
  }
});

pintarNavegacion();
