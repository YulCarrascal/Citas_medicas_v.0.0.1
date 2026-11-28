/**
 * Configuracion principal de la aplicacion Express.
 * Aqui se registran los middlewares globales, los archivos estaticos
 * de la pagina web y las rutas de la API.
 * Se separa de servidor.js para poder probar la app sin levantar
 * un puerto real (por ejemplo, con supertest).
 */

const path = require('path');
const express = require('express');
const cors = require('cors');

const usuarioRutas = require('./rutas/usuarioRutas');
const citaRutas = require('./rutas/citaRutas');
const reporteRutas = require('./rutas/reporteRutas');
const especialidadRutas = require('./rutas/especialidadRutas');
const medicoRutas = require('./rutas/medicoRutas');
const horarioRutas = require('./rutas/horarioRutas');
const manejadorErrores = require('./middlewares/manejadorErrores');

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Pagina web (HTML, CSS y JavaScript sin framework)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Ruta de verificacion de estado de la API
app.get('/api/estado', (req, res) => {
  res.status(200).json({ mensaje: 'API de citas medicas activa' });
});

// Registro de rutas por modulo
app.use('/api/usuarios', usuarioRutas);
app.use('/api/citas', citaRutas);
app.use('/api/reportes', reporteRutas);
app.use('/api/especialidades', especialidadRutas);
app.use('/api/medicos', medicoRutas);
app.use('/api/horarios', horarioRutas);

// Manejo de rutas de API no encontradas
app.use('/api', (req, res) => {
  res.status(404).json({ mensaje: 'Recurso no encontrado' });
});

// Cualquier otra ruta devuelve la pagina de inicio
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Middleware de manejo de errores (debe ir siempre al final)
app.use(manejadorErrores);

module.exports = app;
