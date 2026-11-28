-- =========================================================
-- Script de creacion de base de datos
-- Sistema de Citas Medicas - Version MVP web
--
-- ADVERTENCIA: este script elimina y vuelve a crear las tablas
-- del sistema. Usarlo solo en desarrollo o pruebas. Los datos de
-- demostracion (usuarios con contrasenas cifradas) se cargan con
-- `pnpm db:init`.
-- =========================================================

CREATE DATABASE IF NOT EXISTS citas_medicas
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE citas_medicas;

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
) ENGINE=InnoDB;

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
) ENGINE=InnoDB;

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
        FOREIGN KEY (id_medico) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT chk_horario_dia CHECK (dia_semana BETWEEN 0 AND 6),
    CONSTRAINT chk_horario_rango CHECK (hora_fin > hora_inicio)
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- Citas medicas
--
-- `clave_unica` es una columna generada que solo tiene valor para
-- citas activas (agendada o reprogramada). El indice UNIQUE sobre
-- ella impide dos citas activas del mismo medico en la misma fecha
-- y hora, incluso con solicitudes simultaneas (CP-01). MySQL permite
-- varios NULL en un indice UNIQUE, por eso las citas canceladas o
-- atendidas liberan la franja.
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
    clave_unica    VARCHAR(64) GENERATED ALWAYS AS (
        CASE
            WHEN estado IN ('agendada', 'reprogramada')
            THEN CONCAT(id_medico, '|', fecha_hora)
            ELSE NULL
        END
    ) STORED,
    CONSTRAINT fk_cita_paciente
        FOREIGN KEY (id_paciente) REFERENCES usuarios(id_usuario),
    CONSTRAINT fk_cita_medico
        FOREIGN KEY (id_medico) REFERENCES usuarios(id_usuario),
    UNIQUE KEY uq_cita_medico_fecha_activa (clave_unica)
) ENGINE=InnoDB;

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
