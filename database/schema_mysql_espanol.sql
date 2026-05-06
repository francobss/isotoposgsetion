-- ============================================================
-- ESQUEMA COMPLETO BASE DE DATOS - ISÓTOPOS FC
-- Versión: MySQL 5.5.28
-- Idioma: Español
-- Fecha: 5 de Mayo 2026
-- ============================================================
-- NOTA IMPORTANTE - Compatibilidad MySQL 5.5.28:
-- - fecha_creacion: TIMESTAMP (auto-actualiza al crear)
-- - fecha_actualizacion: DATETIME (debe actualizarse manualmente en queries)
-- - MySQL 5.5 solo permite una columna TIMESTAMP con CURRENT_TIMESTAMP
-- - VARCHAR con UNIQUE: máximo 191 caracteres con utf8mb4 (límite 767 bytes)
-- ============================================================

-- Seleccionar la base de datos
USE isotopos;

-- Desactivar verificación de claves foráneas temporalmente
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. TABLA: roles (Roles de usuario)
-- ============================================================
DROP TABLE IF EXISTS roles;
CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos iniciales de roles
INSERT INTO roles (nombre, descripcion) VALUES
  ('super_admin', 'Súper administrador con control total del sistema'),
  ('admin', 'Administrador del club con permisos de gestión'),
  ('jugador', 'Jugador del equipo con acceso limitado');

-- ============================================================
-- 2. TABLA: usuarios (Usuarios del sistema)
-- ============================================================
DROP TABLE IF EXISTS usuarios;
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre_usuario VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NULL,
  hash_contrasena VARCHAR(255) NOT NULL,
  rol_id INT NOT NULL,
  esta_activo BOOLEAN DEFAULT TRUE,
  ultimo_ingreso DATETIME NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NULL,
  
  INDEX idx_nombre_usuario (nombre_usuario),
  INDEX idx_rol_id (rol_id),
  FOREIGN KEY (rol_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 3. TABLA: estados_jugador (Estados de jugadores)
-- ============================================================
DROP TABLE IF EXISTS estados_jugador;
CREATE TABLE estados_jugador (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  color VARCHAR(7) NOT NULL COMMENT 'Código hexadecimal del color para UI',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos iniciales de estados de jugador
INSERT INTO estados_jugador (nombre, color) VALUES
  ('al_dia', '#10B981'),     -- Verde
  ('debe', '#EF4444'),        -- Rojo
  ('inactivo', '#6B7280'),    -- Gris
  ('lesionado', '#F59E0B');   -- Naranja

-- ============================================================
-- 4. TABLA: jugadores (Jugadores del club)
-- ============================================================
DROP TABLE IF EXISTS jugadores;
CREATE TABLE jugadores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL UNIQUE,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  dni VARCHAR(20) NOT NULL UNIQUE,
  telefono VARCHAR(20) NULL,
  fecha_nacimiento DATE NULL,
  posicion VARCHAR(50) NULL COMMENT 'Posición en el campo',
  numero_camiseta INT NULL UNIQUE,
  foto_perfil VARCHAR(255) NULL,
  estado_id INT NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NULL,
  
  INDEX idx_usuario_id (usuario_id),
  INDEX idx_estado_id (estado_id),
  INDEX idx_dni (dni),
  INDEX idx_numero_camiseta (numero_camiseta),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (estado_id) REFERENCES estados_jugador(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 5. TABLA: estados_pago (Estados de pagos)
-- ============================================================
DROP TABLE IF EXISTS estados_pago;
CREATE TABLE estados_pago (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  color VARCHAR(7) NOT NULL COMMENT 'Código hexadecimal del color para UI',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos iniciales de estados de pago
INSERT INTO estados_pago (nombre, color) VALUES
  ('pendiente', '#F59E0B'),  -- Naranja
  ('pagado', '#10B981'),      -- Verde
  ('vencido', '#EF4444'),     -- Rojo
  ('parcial', '#3B82F6'),     -- Azul
  ('cancelado', '#6B7280');   -- Gris

-- ============================================================
-- 6. TABLA: conceptos_pago (Conceptos de pago)
-- ============================================================
DROP TABLE IF EXISTS conceptos_pago;
CREATE TABLE conceptos_pago (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT NULL,
  monto_predeterminado DECIMAL(10,2) DEFAULT 0.00,
  esta_activo BOOLEAN DEFAULT TRUE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos iniciales de conceptos de pago
INSERT INTO conceptos_pago (nombre, descripcion, monto_predeterminado, esta_activo) VALUES
  ('Cuota Mensual', 'Cuota mensual del club Isótopos FC', 0.00, TRUE),
  ('Indumentaria', 'Ropa y equipamiento deportivo', 0.00, TRUE),
  ('Evento Extra', 'Torneo o evento especial', 0.00, TRUE);

-- ============================================================
-- 7. TABLA: pagos (Pagos de jugadores)
-- ============================================================
DROP TABLE IF EXISTS pagos;
CREATE TABLE pagos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  jugador_id INT NOT NULL,
  concepto_id INT NOT NULL,
  estado_id INT NOT NULL,
  monto DECIMAL(10,2) NOT NULL COMMENT 'Monto total a pagar',
  monto_pagado DECIMAL(10,2) DEFAULT 0.00 COMMENT 'Monto ya pagado',
  fecha_vencimiento DATE NOT NULL,
  fecha_pago DATE NULL,
  anio_periodo SMALLINT NULL COMMENT 'Año de la cuota (ej: 2026)',
  mes_periodo TINYINT NULL COMMENT 'Mes de la cuota (1-12)',
  metodo_pago VARCHAR(50) NULL COMMENT 'efectivo, transferencia, etc.',
  notas TEXT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NULL,
  
  INDEX idx_jugador_id (jugador_id),
  INDEX idx_concepto_id (concepto_id),
  INDEX idx_estado_id (estado_id),
  INDEX idx_fecha_vencimiento (fecha_vencimiento),
  INDEX idx_periodo (anio_periodo, mes_periodo),
  FOREIGN KEY (jugador_id) REFERENCES jugadores(id) ON DELETE CASCADE,
  FOREIGN KEY (concepto_id) REFERENCES conceptos_pago(id),
  FOREIGN KEY (estado_id) REFERENCES estados_pago(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 8. TABLA: tipos_evento (Tipos de eventos)
-- ============================================================
DROP TABLE IF EXISTS tipos_evento;
CREATE TABLE tipos_evento (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos iniciales de tipos de evento
INSERT INTO tipos_evento (nombre) VALUES
  ('partido'),
  ('entrenamiento'),
  ('amistoso'),
  ('torneo');

-- ============================================================
-- 9. TABLA: estados_evento (Estados de eventos)
-- ============================================================
DROP TABLE IF EXISTS estados_evento;
CREATE TABLE estados_evento (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos iniciales de estados de evento
INSERT INTO estados_evento (nombre) VALUES
  ('programado'),
  ('jugado'),
  ('cancelado'),
  ('postergado');

-- ============================================================
-- 10. TABLA: ubicaciones (Ubicaciones de eventos)
-- ============================================================
DROP TABLE IF EXISTS ubicaciones;
CREATE TABLE ubicaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(191) NOT NULL UNIQUE COMMENT 'Max 191 para UNIQUE con utf8mb4 en MySQL 5.5',
  direccion TEXT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 11. TABLA: eventos (Eventos del club)
-- ============================================================
DROP TABLE IF EXISTS eventos;
CREATE TABLE eventos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tipo_id INT NOT NULL,
  estado_id INT NOT NULL DEFAULT 1,
  titulo VARCHAR(255) NOT NULL,
  fecha_evento DATETIME NOT NULL,
  ubicacion_id INT NULL,
  rival VARCHAR(255) NULL COMMENT 'Equipo rival (para partidos)',
  notas TEXT NULL,
  creado_por INT NOT NULL COMMENT 'Usuario que creó el evento',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NULL,
  
  INDEX idx_tipo_id (tipo_id),
  INDEX idx_estado_id (estado_id),
  INDEX idx_fecha_evento (fecha_evento),
  INDEX idx_ubicacion_id (ubicacion_id),
  INDEX idx_creado_por (creado_por),
  FOREIGN KEY (tipo_id) REFERENCES tipos_evento(id),
  FOREIGN KEY (estado_id) REFERENCES estados_evento(id),
  FOREIGN KEY (ubicacion_id) REFERENCES ubicaciones(id),
  FOREIGN KEY (creado_por) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 12. TABLA: asistentes_evento (Asistencia de jugadores a eventos)
-- ============================================================
-- Valores de asistencia:
-- 0 = Sin confirmación del jugador (valor por defecto)
-- 1 = El jugador confirma que asistirá (desde su pantalla)
-- 2 = Asistió (admin confirma asistencia real)
-- 3 = No asistió (admin confirma que no asistió)
-- ============================================================
DROP TABLE IF EXISTS asistentes_evento;
CREATE TABLE asistentes_evento (
  id INT AUTO_INCREMENT PRIMARY KEY,
  evento_id INT NOT NULL,
  jugador_id INT NOT NULL,
  asistio TINYINT DEFAULT 0 COMMENT '0=sin confirmación, 1=jugador confirma asistir, 2=asistió, 3=no asistió',
  notas TEXT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NULL,
  
  UNIQUE KEY evento_jugador_unico (evento_id, jugador_id),
  INDEX idx_evento_id (evento_id),
  INDEX idx_jugador_id (jugador_id),
  CONSTRAINT chk_asistio_values CHECK (asistio IN (0, 1, 2, 3)),
  FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE,
  FOREIGN KEY (jugador_id) REFERENCES jugadores(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 13. TABLA: logs_auditoria (Registros de auditoría)
-- ============================================================
DROP TABLE IF EXISTS logs_auditoria;
CREATE TABLE logs_auditoria (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  accion VARCHAR(50) NOT NULL COMMENT 'login, create, update, delete, etc.',
  tipo_entidad VARCHAR(50) NOT NULL COMMENT 'player, payment, event, etc.',
  entidad_id INT NULL,
  descripcion TEXT NULL,
  valores_antiguos TEXT NULL COMMENT 'JSON con valores anteriores',
  valores_nuevos TEXT NULL COMMENT 'JSON con valores nuevos',
  direccion_ip VARCHAR(45) NULL,
  user_agent TEXT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_usuario_id (usuario_id),
  INDEX idx_entidad (tipo_entidad, entidad_id),
  INDEX idx_accion (accion),
  INDEX idx_fecha_creacion (fecha_creacion),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Reactivar verificación de claves foráneas
-- ============================================================
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- VERIFICACIÓN: Listar todas las tablas creadas
-- ============================================================
SHOW TABLES;

-- ============================================================
-- VERIFICACIÓN: Contar registros en tablas de catálogo
-- ============================================================
SELECT 'roles' as tabla, COUNT(*) as registros FROM roles
UNION ALL
SELECT 'estados_jugador', COUNT(*) FROM estados_jugador
UNION ALL
SELECT 'estados_pago', COUNT(*) FROM estados_pago
UNION ALL
SELECT 'conceptos_pago', COUNT(*) FROM conceptos_pago
UNION ALL
SELECT 'tipos_evento', COUNT(*) FROM tipos_evento
UNION ALL
SELECT 'estados_evento', COUNT(*) FROM estados_evento;

-- ============================================================
-- SCRIPT COMPLETADO
-- ============================================================
-- Base de datos: isotopos
-- Tablas creadas: 13
-- Versión: MySQL 5.5.28
-- ============================================================
