/**
 * Servicio de disponibilidad.
 *
 * Calcula las franjas libres de un medico para una fecha determinada
 * a partir de sus bloques de horario y de las citas activas ya
 * registradas. La duracion de cada cita es fija (30 minutos), lo que
 * mantiene el MVP simple y predecible.
 */

const horarioRepositorio = require('../repositorios/horarioRepositorio');
const citaRepositorio = require('../repositorios/citaRepositorio');

const DURACION_MINUTOS = 30;
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const FORMATO_FECHA_HORA = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/;

function dosDigitos(valor) {
  return String(valor).padStart(2, '0');
}

/**
 * Convierte una hora 'HH:mm:ss' o 'HH:mm' a minutos desde medianoche.
 * @param {string} hora
 */
function horaAMinutos(hora) {
  const [h, m] = String(hora).split(':').map(Number);
  return h * 60 + m;
}

/**
 * Convierte minutos desde medianoche a 'HH:mm'.
 * @param {number} minutos
 */
function minutosAHora(minutos) {
  return `${dosDigitos(Math.floor(minutos / 60))}:${dosDigitos(minutos % 60)}`;
}

/**
 * Retorna la fecha local de hoy en formato 'YYYY-MM-DD'.
 */
function fechaHoy() {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${dosDigitos(ahora.getMonth() + 1)}-${dosDigitos(ahora.getDate())}`;
}

/**
 * Retorna el dia de la semana (0 = domingo ... 6 = sabado) de una fecha.
 * @param {string} fecha 'YYYY-MM-DD'
 */
function diaSemanaDe(fecha) {
  return new Date(`${fecha}T00:00:00`).getDay();
}

/**
 * Valida que una cadena tenga formato de fecha.
 * @param {string} fecha
 */
function fechaValida(fecha) {
  if (!FORMATO_FECHA.test(fecha)) return false;
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const fechaObj = new Date(`${fecha}T00:00:00`);
  return (
    !Number.isNaN(fechaObj.getTime()) &&
    fechaObj.getFullYear() === anio &&
    fechaObj.getMonth() + 1 === mes &&
    fechaObj.getDate() === dia
  );
}

/**
 * Calcula las franjas disponibles de un medico en una fecha.
 * @param {number} idMedico
 * @param {string} fecha 'YYYY-MM-DD'
 * @returns {Promise<{fecha:string, diaSemana:number, duracionMinutos:number, franjas:string[]}>}
 */
async function calcularDisponibilidad(idMedico, fecha) {
  if (!fechaValida(fecha)) {
    const error = new Error('La fecha debe tener el formato YYYY-MM-DD');
    error.status = 400;
    throw error;
  }

  const diaSemana = diaSemanaDe(fecha);
  const bloques = await horarioRepositorio.listarPorMedicoYDia(idMedico, diaSemana);
  const citas = await citaRepositorio.consultarActivasPorMedicoYFecha(idMedico, fecha);

  // Las fechas pasadas no tienen disponibilidad.
  if (fecha < fechaHoy()) {
    return { fecha, diaSemana, duracionMinutos: DURACION_MINUTOS, franjas: [] };
  }

  const ocupadas = new Set(citas.map((cita) => String(cita.fecha_hora).slice(11, 16)));

  const ahora = new Date();
  const esHoy = fecha === fechaHoy();
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();

  const franjas = [];
  for (const bloque of bloques) {
    const inicio = horaAMinutos(bloque.hora_inicio);
    const fin = horaAMinutos(bloque.hora_fin);

    for (let minuto = inicio; minuto + DURACION_MINUTOS <= fin; minuto += DURACION_MINUTOS) {
      const hora = minutosAHora(minuto);
      if (esHoy && minuto <= minutosAhora) continue;
      if (ocupadas.has(hora)) continue;
      franjas.push(hora);
    }
  }

  return {
    fecha,
    diaSemana,
    duracionMinutos: DURACION_MINUTOS,
    franjas,
  };
}

/**
 * Verifica que una fecha y hora concretas correspondan a una franja
 * valida del medico y que no exista otra cita activa en ese momento.
 * @param {number} idMedico
 * @param {string} fechaHora 'YYYY-MM-DD HH:mm[:ss]'
 * @param {number|null} idCitaExcluir cita que se esta reprogramando
 * @returns {Promise<{valida:boolean, mensaje?:string}>}
 */
async function validarFranja(idMedico, fechaHora, idCitaExcluir = null) {
  if (!FORMATO_FECHA_HORA.test(String(fechaHora))) {
    return { valida: false, mensaje: 'La fecha y hora deben tener el formato YYYY-MM-DD HH:mm' };
  }

  const fecha = String(fechaHora).slice(0, 10);
  const hora = String(fechaHora).slice(11, 16);
  const normalizada = `${fecha} ${hora}:00`;

  if (!fechaValida(fecha)) {
    return { valida: false, mensaje: 'La fecha no es valida' };
  }

  const momento = new Date(`${fecha}T${hora}:00`);
  if (Number.isNaN(momento.getTime()) || momento.getTime() <= Date.now()) {
    return { valida: false, mensaje: 'La cita debe programarse para una fecha y hora futuras' };
  }

  const diaSemana = diaSemanaDe(fecha);
  const bloques = await horarioRepositorio.listarPorMedicoYDia(idMedico, diaSemana);
  const minutos = horaAMinutos(hora);

  const dentroDeHorario = bloques.some((bloque) => {
    const inicio = horaAMinutos(bloque.hora_inicio);
    const fin = horaAMinutos(bloque.hora_fin);
    const alineada = (minutos - inicio) % DURACION_MINUTOS === 0;
    return minutos >= inicio && minutos + DURACION_MINUTOS <= fin && alineada;
  });

  if (!dentroDeHorario) {
    return { valida: false, mensaje: 'El medico no atiende en esa fecha y hora' };
  }

  const ocupada = await citaRepositorio.existeCitaActivaEnFranja(idMedico, normalizada, idCitaExcluir);
  if (ocupada) {
    return { valida: false, mensaje: 'Esa franja ya fue reservada por otro paciente' };
  }

  return { valida: true };
}

/**
 * Indica si faltan al menos dos horas para una cita.
 * Regla del plan de pruebas para cancelar o reprogramar.
 * @param {string} fechaHora
 */
function cumpleAnticipacionMinima(fechaHora) {
  const momento = new Date(String(fechaHora).replace(' ', 'T'));
  return momento.getTime() - Date.now() >= 2 * 60 * 60 * 1000;
}

module.exports = {
  DURACION_MINUTOS,
  calcularDisponibilidad,
  validarFranja,
  cumpleAnticipacionMinima,
  fechaValida,
  fechaHoy,
};
