/**
 * Inicializa la base de datos del sistema de citas medicas.
 *
 * 1. Ejecuta `recursos/schema.sql` (crea la base y las tablas).
 * 2. Carga usuarios de demostracion con contrasenas cifradas (bcrypt).
 * 3. Carga horarios y algunas citas de ejemplo.
 *
 * Uso:  pnpm db:init
 *
 * Requiere las variables DB_* del archivo .env
 */

require('dotenv').config({
  path: process.env.ENV_FILE || '.env'
});

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const ES_TIDB = process.env.DB_TIDB === 'true' || (process.env.DB_HOST || '').includes('tidbcloud');
const RUTA_SCHEMA = path.join(
  __dirname,
  '..',
  'recursos',
  ES_TIDB ? 'schema-tidb.sql' : 'schema.sql',
);
const NOMBRE_BD = process.env.DB_NOMBRE || 'citas_medicas';

const USUARIOS_DEMO = [
  {
    nombre: 'Laura Sistemas',
    email: 'laura.admin@correo.com',
    password: 'clave123',
    rol: 'administrador',
    idEspecialidad: null,
    registroProfesional: null,
    telefono: '3001112233',
  },
  {
    nombre: 'Carlos Gomez',
    email: 'carlos.gomez@correo.com',
    password: 'clave123',
    rol: 'medico',
    idEspecialidad: 'Medicina general',
    registroProfesional: 'RM-1001',
    telefono: '3002223344',
  },
  {
    nombre: 'Maria Rodriguez',
    email: 'maria.rodriguez@correo.com',
    password: 'clave123',
    rol: 'medico',
    idEspecialidad: 'Pediatria',
    registroProfesional: 'RM-1002',
    telefono: '3003334455',
  },
  {
    nombre: 'Andres Martinez',
    email: 'andres.martinez@correo.com',
    password: 'clave123',
    rol: 'medico',
    idEspecialidad: 'Dermatologia',
    registroProfesional: 'RM-1003',
    telefono: '3004445566',
  },
  {
    nombre: 'Ana Perez',
    email: 'ana.perez@correo.com',
    password: 'clave123',
    rol: 'paciente',
    idEspecialidad: null,
    registroProfesional: null,
    telefono: '3005556677',
  },
  {
    nombre: 'Juan Torres',
    email: 'juan.torres@correo.com',
    password: 'clave123',
    rol: 'paciente',
    idEspecialidad: null,
    registroProfesional: null,
    telefono: '3006667788',
  },
];

async function inicializar() {
  const conexion = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USUARIO || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  });

  try {
    if (!/^[a-zA-Z0-9_]+$/.test(NOMBRE_BD)) {
      throw new Error('DB_NOMBRE solo puede contener letras, numeros y guion bajo');
    }

    console.log(`Ejecutando ${ES_TIDB ? 'recursos/schema-tidb.sql' : 'recursos/schema.sql'} ...`);
    const schema = fs
      .readFileSync(RUTA_SCHEMA, 'utf8')
      .replace(/citas_medicas/g, () => NOMBRE_BD);

    if (!ES_TIDB) {
      // En MySQL local se crea la base de datos; en TiDB Starter ya existe.
      await conexion.query(schema);
    } else {
      // TiDB Starter: usar la base existente, no crear ni hacer USE.
      await conexion.query(`USE \`${NOMBRE_BD}\``);
      await conexion.query(schema);
    }
    console.log('Base de datos y tablas creadas.');

    const [especialidades] = await conexion.query(
      'SELECT id_especialidad, nombre FROM especialidades'
    );
    const mapaEspecialidades = new Map(
      especialidades.map((fila) => [fila.nombre, fila.id_especialidad])
    );

    const idsUsuarios = {};
    for (const usuario of USUARIOS_DEMO) {
      const hash = await bcrypt.hash(usuario.password, 10);
      const idEspecialidad = usuario.idEspecialidad
        ? mapaEspecialidades.get(usuario.idEspecialidad)
        : null;

      const [resultado] = await conexion.execute(
        `INSERT INTO usuarios
           (nombre, email, password, rol, id_especialidad, registro_profesional, telefono)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          usuario.nombre,
          usuario.email,
          hash,
          usuario.rol,
          idEspecialidad,
          usuario.registroProfesional,
          usuario.telefono,
        ]
      );
      idsUsuarios[usuario.email] = resultado.insertId;
    }
    console.log(`${USUARIOS_DEMO.length} usuarios de demostracion creados.`);

    // Horarios de lunes a viernes (08:00-12:00 y 14:00-18:00)
    // y sabado (08:00-12:00) para los medicos.
    const medicos = ['carlos.gomez@correo.com', 'maria.rodriguez@correo.com', 'andres.martinez@correo.com'];
    for (const email of medicos) {
      const idMedico = idsUsuarios[email];
      for (let dia = 1; dia <= 5; dia += 1) {
        await conexion.execute(
          'INSERT INTO horarios (id_medico, dia_semana, hora_inicio, hora_fin) VALUES (?, ?, ?, ?)',
          [idMedico, dia, '08:00:00', '12:00:00']
        );
        await conexion.execute(
          'INSERT INTO horarios (id_medico, dia_semana, hora_inicio, hora_fin) VALUES (?, ?, ?, ?)',
          [idMedico, dia, '14:00:00', '18:00:00']
        );
      }
      await conexion.execute(
        'INSERT INTO horarios (id_medico, dia_semana, hora_inicio, hora_fin) VALUES (?, ?, ?, ?)',
        [idMedico, 6, '08:00:00', '12:00:00']
      );
    }
    console.log('Horarios de demostracion creados.');

    // Citas de ejemplo para el siguiente dia con horario (no domingo)
    const idPacienteAna = idsUsuarios['ana.perez@correo.com'];
    const idPacienteJuan = idsUsuarios['juan.torres@correo.com'];
    const idMedicoCarlos = idsUsuarios['carlos.gomez@correo.com'];
    const idMedicoMaria = idsUsuarios['maria.rodriguez@correo.com'];

    const fechaDemo = new Date();
    fechaDemo.setDate(fechaDemo.getDate() + 1);
    while (fechaDemo.getDay() === 0) {
      fechaDemo.setDate(fechaDemo.getDate() + 1);
    }
    const dosDigitos = (n) => String(n).padStart(2, '0');
    const fechaDemoISO = `${fechaDemo.getFullYear()}-${dosDigitos(fechaDemo.getMonth() + 1)}-${dosDigitos(fechaDemo.getDate())}`;

    const citasDemo = [
      [idPacienteAna, idMedicoCarlos, '09:00:00', 'Consulta de control general'],
      [idPacienteJuan, idMedicoMaria, '10:30:00', 'Control pediatrico'],
    ];

    for (const [idPaciente, idMedico, hora, motivo] of citasDemo) {
      await conexion.execute(
        `INSERT INTO citas (id_paciente, id_medico, fecha_hora, motivo)
         VALUES (?, ?, CONCAT(?, ' ', ?), ?)`,
        [idPaciente, idMedico, fechaDemoISO, hora, motivo]
      );
    }
    console.log('Citas de demostracion creadas.');

    console.log('\nBase de datos inicializada correctamente.');
    console.log('Cuentas de prueba (contrasena: clave123):');
    console.log('  Administrador: laura.admin@correo.com');
    console.log('  Medico:        carlos.gomez@correo.com');
    console.log('  Medico:        maria.rodriguez@correo.com');
    console.log('  Paciente:      ana.perez@correo.com');
    console.log('  Paciente:      juan.torres@correo.com');
  } finally {
    await conexion.end();
  }
}

inicializar().catch((error) => {
  console.error('No fue posible inicializar la base de datos:', error.message);
  process.exit(1);
});
