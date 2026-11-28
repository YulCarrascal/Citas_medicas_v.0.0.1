-- =========================================================
-- Script de creacion de base de datos para TiDB Cloud Starter
-- Sistema de Citas Medicas - Version MVP web
--
-- Adaptado para TiDB Cloud Starter (plan gratuito).
-- No incluye CREATE DATABASE: se usa la base existente.
-- =========================================================

-- Se eliminan en orden inverso a las dependencias
DROP TABLE IF EXISTS citas;
DROP TABLE IF EXISTS horarios;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS especialidades;

-- ---------------------------------------------------------
-- Especialidades medicas
-- ---------------------------------------------------------
CREATE TABLE especialidades (
    id_especialidad INT AUTO_INCREMENT PRIMARY KEY,
    nombre          VARCHAR(100) NOT NULL UNIQUE,
    descripcion     VARCHAR(255)
);

-- ---------------------------------------------------------
-- Usuarios (pacientes, medicos y administradores)
-- Los medicos referencian una especialidad.
-- ---------------------------------------------------------
CREATE TABLE usuarios (
    id_usuario           INT AUTO_INCREMENT PRIMARY KEY,
    nombre               VARCHAR(120) NOT NULL,
    email                VARCHAR(150) NOT NULL UNIQUE,
    password             VARCHAR(255) NOT NULL,
    rol                  ENUM('paciente', 'medico', 'administrador') NOT NULL,
    id_especialidad      INT NULL,
    registro_profesional VARCHAR(60) NULL UNIQUE,
    telefono             VARCHAR(30) NULL,
    fecha_registro       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activo               BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_usuario_especialidad
        FOREIGN KEY (id_especialidad) REFERENCES especialidades(id_especialidad)
);

-- ---------------------------------------------------------
-- Bloques de disponibilidad definidos por cada medico.
-- dia_semana usa la convencion de JavaScript: 0 = domingo ... 6 = sabado.
-- ---------------------------------------------------------
CREATE TABLE horarios (
    id_horario  INT AUTO_INCREMENT PRIMARY KEY,
    id_medico   INT NOT NULL,
    dia_semana  TINYINT NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin    TIME NOT NULL,
    activo      BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_horario_medico
        FOREIGN KEY (id_medico) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- Citas medicas
--
-- NOTA: en TiDB Cloud Starter no se usa columna generada STORED.
-- La unicidad de citas activas por medico/fecha se valida desde
-- la aplicacion (servicio disponibilidadServicio.js).
-- ---------------------------------------------------------
CREATE TABLE citas (
    id_cita        INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente    INT NOT NULL,
    id_medico      INT NOT NULL,
    fecha_hora     DATETIME NOT NULL,
    motivo         VARCHAR(255) NOT NULL,
    estado         ENUM('agendada', 'reprogramada', 'cancelada', 'atendida')
                   NOT NULL DEFAULT 'agendada',
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cita_paciente
        FOREIGN KEY (id_paciente) REFERENCES usuarios(id_usuario),
    CONSTRAINT fk_cita_medico
        FOREIGN KEY (id_medico) REFERENCES usuarios(id_usuario)
);

-- Indices de apoyo para agenda, disponibilidad y reportes
CREATE INDEX idx_citas_paciente ON citas(id_paciente);
CREATE INDEX idx_citas_medico   ON citas(id_medico);
CREATE INDEX idx_citas_fecha    ON citas(fecha_hora);
CREATE INDEX idx_horarios_medico ON horarios(id_medico, dia_semana);
CREATE INDEX idx_usuarios_rol    ON usuarios(rol);

-- ---------------------------------------------------------
-- Especialidades de demostracion
-- ---------------------------------------------------------
INSERT INTO especialidades (nombre, descripcion) VALUES
    ('Medicina general', 'Atencion medica general'),
    ('Pediatria',        'Atencion de ninos y adolescentes'),
    ('Dermatologia',     'Atencion de piel y anexos'),
    ('Cardiologia',      'Atencion del corazon y sistema circulatorio'),
    ('Ginecologia',      'Salud integral de la mujer');
