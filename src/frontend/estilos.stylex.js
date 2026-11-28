/**
 * Estilos de la interfaz web escritos con StyleX (Meta).
 *
 * Este archivo se compila con `pnpm build:styles`:
 *  - @babel/core + @stylexjs/babel-plugin generan las clases atomicas.
 *  - @stylexjs/stylex provee `props()` en el navegador.
 *
 * Paleta: blanco, varios verdes y negro. No se editan a mano los archivos
 * generados en public/assets/css/stylex.css ni public/assets/js/stylex.js.
 *
 * Nota: el nombre termina en `.stylex.js` porque el plugin de StyleX requiere
 * esa extension para poder generar los hashes de las variables de tema.
 */

import * as stylex from '@stylexjs/stylex';

/* ---------- Variables de tema ---------- */

export const vars = stylex.defineVars({
  negro: '#0a0d0b',
  negroSuave: '#18211b',
  blanco: '#ffffff',
  verde: '#16a34a',
  verdeMedio: '#22c55e',
  verdeClaro: '#dcfce7',
  verdeMenta: '#f0fdf4',
  verdeOscuro: '#14532d',
  verdeBorde: '#bbf7d0',
  gris: '#5b6b60',
  grisClaro: '#f3f7f4',
  borde: '#d9e4dc',
  sombra: '0 10px 30px rgba(10, 13, 11, 0.10)',
});

export const tema = stylex.createTheme(vars, {
  negro: '#0a0d0b',
  negroSuave: '#18211b',
  blanco: '#ffffff',
  verde: '#16a34a',
  verdeMedio: '#22c55e',
  verdeClaro: '#dcfce7',
  verdeMenta: '#f0fdf4',
  verdeOscuro: '#14532d',
  verdeBorde: '#bbf7d0',
  gris: '#5b6b60',
  grisClaro: '#f3f7f4',
  borde: '#d9e4dc',
  sombra: '0 10px 30px rgba(10, 13, 11, 0.10)',
});

/* ---------- Estilos ---------- */

export const estilos = stylex.create({
  global: {
    boxSizing: 'border-box',
  },

  body: {
    margin: 0,
    fontFamily: '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif',
    backgroundColor: vars.blanco,
    color: vars.negro,
    lineHeight: 1.55,
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
  },

  enlace: {
    color: vars.verdeOscuro,
    textDecoration: 'none',
    ':hover': {
      textDecoration: 'underline',
    },
  },

  titulo: {
    lineHeight: 1.2,
    marginBottom: '0.5rem',
  },

  parrafo: {
    marginBottom: '1rem',
  },

  contenedor: {
    width: 'min(1100px, 92%)',
    margin: '0 auto',
  },

  cabecera: {
    backgroundColor: vars.blanco,
    borderBottom: `1px solid ${vars.borde}`,
    position: 'sticky',
    top: 0,
    zIndex: 20,
  },

  cabeceraContenedor: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem',
    padding: '0.85rem 0',
    flexWrap: 'wrap',
    '@media (max-width: 620px)': {
      justifyContent: 'center',
    },
  },

  marca: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.55rem',
    fontWeight: 800,
    fontSize: '1.2rem',
    color: vars.negro,
    textDecoration: 'none',
    ':hover': {
      textDecoration: 'none',
    },
  },

  marcaLogo: {
    width: '34px',
    height: '34px',
    borderRadius: '10px',
    display: 'block',
  },

  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    flexWrap: 'wrap',
  },

  navEnlace: {
    padding: '0.45rem 0.7rem',
    borderRadius: '8px',
    fontSize: '0.93rem',
    fontWeight: 600,
    color: vars.gris,
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    ':hover': {
      backgroundColor: vars.grisClaro,
      color: vars.negro,
      textDecoration: 'none',
    },
  },

  usuarioNav: {
    fontSize: '0.85rem',
    color: vars.gris,
    padding: '0 0.35rem',
  },

  boton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    padding: '0.65rem 1.1rem',
    borderRadius: '9px',
    border: '1px solid transparent',
    font: 'inherit',
    fontWeight: 700,
    fontSize: '0.94rem',
    cursor: 'pointer',
    transition: 'background-color 160ms ease, transform 160ms ease, border-color 160ms ease',
    ':hover': {
      transform: 'translateY(-1px)',
      textDecoration: 'none',
    },
    ':disabled': {
      opacity: 0.55,
      cursor: 'not-allowed',
      transform: 'none',
    },
  },

  botonPrimario: {
    backgroundColor: vars.verde,
    color: vars.blanco,
    ':hover': {
      backgroundColor: vars.verdeOscuro,
    },
  },

  botonSecundario: {
    backgroundColor: vars.blanco,
    borderColor: vars.borde,
    color: vars.negro,
    ':hover': {
      borderColor: vars.verde,
      color: vars.verdeOscuro,
    },
  },

  botonPeligro: {
    backgroundColor: vars.negro,
    color: vars.blanco,
    borderColor: vars.negro,
    ':hover': {
      backgroundColor: vars.negroSuave,
    },
  },

  botonPequeno: {
    padding: '0.35rem 0.65rem',
    fontSize: '0.82rem',
  },

  principal: {
    flex: 1,
    padding: '2rem 0 3rem',
    '@media (max-width: 620px)': {
      paddingTop: '1.4rem',
    },
  },

  seccion: {
    marginBottom: '2rem',
  },

  seccionTitulo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem',
    flexWrap: 'wrap',
    marginBottom: '1rem',
  },

  seccionTituloH2: {
    fontSize: '1.35rem',
    margin: 0,
  },

  textoSuave: {
    color: vars.gris,
  },

  textoCentrado: {
    textAlign: 'center',
  },

  oculto: {
    display: 'none',
  },

  hero: {
    background: 'linear-gradient(135deg, #14532d 0%, #16a34a 55%, #22c55e 100%)',
    color: vars.blanco,
    borderRadius: '18px',
    padding: '2.6rem 2rem',
    marginBottom: '2rem',
    boxShadow: vars.sombra,
    position: 'relative',
    overflow: 'hidden',
    '::after': {
      content: '""',
      position: 'absolute',
      right: '-60px',
      top: '-60px',
      width: '260px',
      height: '260px',
      borderRadius: '50%',
      backgroundColor: 'rgba(255, 255, 255, 0.12)',
    },
    '@media (max-width: 620px)': {
      padding: '1.8rem 1.2rem',
    },
  },

  heroH1: {
    fontSize: 'clamp(1.7rem, 4vw, 2.5rem)',
    maxWidth: '620px',
    marginBottom: '0.75rem',
  },

  heroP: {
    maxWidth: '560px',
    color: vars.verdeClaro,
    fontSize: '1.03rem',
  },

  heroAcciones: {
    display: 'flex',
    gap: '0.7rem',
    flexWrap: 'wrap',
    marginTop: '1.2rem',
  },

  botonHero: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
    color: vars.blanco,
    ':hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.24)',
      color: vars.blanco,
    },
  },

  tarjeta: {
    backgroundColor: vars.blanco,
    border: `1px solid ${vars.borde}`,
    borderRadius: '12px',
    padding: '1.25rem',
    boxShadow: '0 2px 10px rgba(10, 13, 11, 0.05)',
  },

  tarjetaAdyacente: {
    marginTop: '1rem',
  },

  tarjetaH3: {
    fontSize: '1.05rem',
    marginBottom: '0.35rem',
  },

  rejilla: {
    display: 'grid',
    gap: '1rem',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
  },

  medicoCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
  },

  medicoCabecera: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
  },

  avatar: {
    width: '46px',
    height: '46px',
    borderRadius: '50%',
    backgroundColor: vars.verdeClaro,
    color: vars.verdeOscuro,
    display: 'grid',
    placeItems: 'center',
    fontWeight: 800,
    fontSize: '1.05rem',
    flexShrink: 0,
  },

  medicoCardBoton: {
    marginTop: 'auto',
  },

  etiqueta: {
    display: 'inline-block',
    backgroundColor: vars.verdeClaro,
    color: vars.verdeOscuro,
    borderRadius: '999px',
    padding: '0.15rem 0.65rem',
    fontSize: '0.78rem',
    fontWeight: 700,
  },

  formulario: {
    display: 'grid',
    gap: '0.9rem',
  },

  campo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
  },

  campoLabel: {
    fontSize: '0.86rem',
    fontWeight: 700,
    color: vars.gris,
  },

  campoControl: {
    font: 'inherit',
    padding: '0.6rem 0.7rem',
    border: `1px solid ${vars.borde}`,
    borderRadius: '8px',
    backgroundColor: vars.blanco,
    color: vars.negro,
    width: '100%',
    ':focus': {
      outline: '2px solid #16a34a',
      outlineOffset: '1px',
      borderColor: vars.verde,
    },
  },

  campoTextarea: {
    resize: 'vertical',
    minHeight: '80px',
  },

  filaCampos: {
    display: 'grid',
    gap: '0.9rem',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  },

  accionesFormulario: {
    display: 'flex',
    gap: '0.6rem',
    flexWrap: 'wrap',
    alignItems: 'center',
  },

  franjas: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
    marginTop: '0.4rem',
  },

  franja: {
    font: 'inherit',
    fontWeight: 700,
    fontSize: '0.88rem',
    padding: '0.45rem 0.8rem',
    borderRadius: '8px',
    border: `1px solid ${vars.borde}`,
    cursor: 'pointer',
    transition: 'all 160ms ease',
    ':hover': {
      borderColor: vars.verde,
      color: vars.verdeOscuro,
    },
  },

  franjaNormal: {
    backgroundColor: vars.blanco,
  },

  franjaSeleccionada: {
    backgroundColor: vars.verde,
    borderColor: vars.verde,
    color: vars.blanco,
  },

  tablaContenedor: {
    overflowX: 'auto',
    border: `1px solid ${vars.borde}`,
    borderRadius: '12px',
    backgroundColor: vars.blanco,
  },

  tabla: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.9rem',
    minWidth: '620px',
  },

  celda: {
    textAlign: 'left',
    padding: '0.7rem 0.8rem',
    borderBottom: `1px solid ${vars.borde}`,
    verticalAlign: 'middle',
  },

  cabeceraTabla: {
    backgroundColor: vars.grisClaro,
    fontSize: '0.78rem',
    textTransform: 'uppercase',
    letterSpacing: '0.03em',
    color: vars.gris,
  },

  ultimaCelda: {
    borderBottomWidth: 0,
  },

  fila: {
    ':hover': {
      backgroundColor: vars.grisClaro,
    },
  },

  estado: {
    display: 'inline-block',
    padding: '0.15rem 0.55rem',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: 800,
    textTransform: 'capitalize',
  },

  estadoActiva: {
    backgroundColor: vars.verdeClaro,
    color: vars.verdeOscuro,
  },

  estadoCancelada: {
    backgroundColor: vars.negro,
    color: vars.blanco,
  },

  estadoAtendida: {
    backgroundColor: vars.verdeOscuro,
    color: vars.blanco,
  },

  mensaje: {
    borderRadius: '9px',
    padding: '0.7rem 0.9rem',
    fontSize: '0.9rem',
    border: '1px solid transparent',
    marginBottom: '0.9rem',
  },

  mensajeError: {
    backgroundColor: vars.negro,
    color: vars.blanco,
    borderColor: vars.negro,
  },

  mensajeExito: {
    backgroundColor: vars.verdeClaro,
    color: vars.verdeOscuro,
    borderColor: vars.verdeBorde,
  },

  mensajeAviso: {
    backgroundColor: vars.grisClaro,
    color: vars.negro,
    borderColor: vars.borde,
  },

  modalFondo: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(10, 13, 11, 0.60)',
    display: 'grid',
    placeItems: 'center',
    padding: '1rem',
    zIndex: 50,
  },

  modal: {
    backgroundColor: vars.blanco,
    borderRadius: '12px',
    width: 'min(520px, 100%)',
    padding: '1.4rem',
    boxShadow: vars.sombra,
    maxHeight: '90vh',
    overflowY: 'auto',
  },

  pie: {
    borderTop: `1px solid ${vars.borde}`,
    backgroundColor: vars.blanco,
    padding: '1.2rem 0',
    fontSize: '0.85rem',
    color: vars.gris,
  },

  avisoDemo: {
    backgroundColor: vars.grisClaro,
    border: `1px dashed ${vars.borde}`,
    borderRadius: '9px',
    padding: '0.8rem 1rem',
    fontSize: '0.85rem',
    color: vars.gris,
  },

  avisoDemoCode: {
    backgroundColor: vars.borde,
    padding: '0.05rem 0.3rem',
    borderRadius: '4px',
  },

  dosColumnas: {
    display: 'grid',
    gap: '1.25rem',
    gridTemplateColumns: '1fr',
    '@media (min-width: 860px)': {
      gridTemplateColumns: '1.1fr 0.9fr',
      alignItems: 'start',
    },
  },
});

/* ---------- Reglas de aplicacion ----------
 * El runtime `aplicar-estilos.js` recorre el DOM y aniade las clases
 * atomicas generadas por StyleX a los elementos que coinciden con
 * estos selectores. Se conservan las clases semanticas originales para
 * que la logica de las paginas siga funcionando igual.
 */

export const reglas = [
  ['*', estilos.global],
  ['body', estilos.body],
  ['a', estilos.enlace],
  ['h1, h2, h3', estilos.titulo],
  ['p', estilos.parrafo],
  ['.contenedor', estilos.contenedor],
  ['.cabecera', estilos.cabecera],
  ['.cabecera .contenedor', estilos.cabeceraContenedor],
  ['.marca', estilos.marca],
  ['.marca-logo', estilos.marcaLogo],
  ['.nav a, .nav button', estilos.navEnlace],
  ['.usuario-nav', estilos.usuarioNav],
  ['.boton', estilos.boton],
  ['.boton-primario', estilos.botonPrimario],
  ['.boton-secundario', estilos.botonSecundario],
  ['.boton-peligro', estilos.botonPeligro],
  ['.boton-pequeno', estilos.botonPequeno],
  ['main', estilos.principal],
  ['.seccion', estilos.seccion],
  ['.seccion-titulo', estilos.seccionTitulo],
  ['.seccion-titulo h2', estilos.seccionTituloH2],
  ['.texto-suave', estilos.textoSuave],
  ['.texto-centrado', estilos.textoCentrado],
  ['.hero', estilos.hero],
  ['.hero h1', estilos.heroH1],
  ['.hero p', estilos.heroP],
  ['.hero-acciones', estilos.heroAcciones],
  ['.boton-hero', estilos.botonHero],
  ['.tarjeta', estilos.tarjeta],
  ['.tarjeta + .tarjeta', estilos.tarjetaAdyacente],
  ['.tarjeta h3', estilos.tarjetaH3],
  ['.rejilla', estilos.rejilla],
  ['.medico-card', estilos.medicoCard],
  ['.medico-cabecera', estilos.medicoCabecera],
  ['.avatar', estilos.avatar],
  ['.medico-card .boton', estilos.medicoCardBoton],
  ['.etiqueta', estilos.etiqueta],
  ['.formulario', estilos.formulario],
  ['.campo', estilos.campo],
  ['.campo label', estilos.campoLabel],
  ['.campo input, .campo select, .campo textarea', estilos.campoControl],
  ['.campo textarea', estilos.campoTextarea],
  ['.fila-campos', estilos.filaCampos],
  ['.acciones-formulario', estilos.accionesFormulario],
  ['.franjas', estilos.franjas],
  ['.franja', estilos.franja],
  ['.franja:not(.seleccionada)', estilos.franjaNormal],
  ['.franja.seleccionada', estilos.franjaSeleccionada],
  ['.tabla-contenedor', estilos.tablaContenedor],
  ['table', estilos.tabla],
  ['th, td', estilos.celda],
  ['th', estilos.cabeceraTabla],
  ['tbody tr', estilos.fila],
  ['tbody tr:last-child td', estilos.ultimaCelda],
  ['.estado', estilos.estado],
  ['.estado-agendada, .estado-reprogramada', estilos.estadoActiva],
  ['.estado-cancelada', estilos.estadoCancelada],
  ['.estado-atendida', estilos.estadoAtendida],
  ['.mensaje', estilos.mensaje],
  ['.mensaje-error', estilos.mensajeError],
  ['.mensaje-exito', estilos.mensajeExito],
  ['.mensaje-aviso', estilos.mensajeAviso],
  ['.modal-fondo', estilos.modalFondo],
  ['.modal', estilos.modal],
  ['.pie', estilos.pie],
  ['.aviso-demo', estilos.avisoDemo],
  ['.aviso-demo code', estilos.avisoDemoCode],
  ['.dos-columnas', estilos.dosColumnas],
  // Debe ir al final: oculta tambien al modal, que tiene display: grid.
  ['.oculto', estilos.oculto],
];

