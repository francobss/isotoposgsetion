-- ============================================================
-- TRIGGERS PARA AUTO-ACTUALIZACIÓN - MySQL 5.5.28
-- Fecha: 5 de Mayo 2026
-- ============================================================
-- Estos triggers actualizan automáticamente el campo fecha_actualizacion
-- cuando se modifica un registro, simulando el comportamiento de 
-- ON UPDATE CURRENT_TIMESTAMP que MySQL 5.5 no soporta en múltiples campos
-- ============================================================

USE isotopos;

DELIMITER $$

-- ============================================================
-- TRIGGERS: usuarios
-- ============================================================
DROP TRIGGER IF EXISTS usuarios_before_update$$
CREATE TRIGGER usuarios_before_update
BEFORE UPDATE ON usuarios
FOR EACH ROW
BEGIN
  SET NEW.fecha_actualizacion = NOW();
END$$

-- ============================================================
-- TRIGGERS: jugadores
-- ============================================================
DROP TRIGGER IF EXISTS jugadores_before_update$$
CREATE TRIGGER jugadores_before_update
BEFORE UPDATE ON jugadores
FOR EACH ROW
BEGIN
  SET NEW.fecha_actualizacion = NOW();
END$$

-- ============================================================
-- TRIGGERS: conceptos_pago
-- ============================================================
DROP TRIGGER IF EXISTS conceptos_pago_before_update$$
CREATE TRIGGER conceptos_pago_before_update
BEFORE UPDATE ON conceptos_pago
FOR EACH ROW
BEGIN
  SET NEW.fecha_actualizacion = NOW();
END$$

-- ============================================================
-- TRIGGERS: pagos
-- ============================================================
DROP TRIGGER IF EXISTS pagos_before_update$$
CREATE TRIGGER pagos_before_update
BEFORE UPDATE ON pagos
FOR EACH ROW
BEGIN
  SET NEW.fecha_actualizacion = NOW();
END$$

-- ============================================================
-- TRIGGERS: eventos
-- ============================================================
DROP TRIGGER IF EXISTS eventos_before_update$$
CREATE TRIGGER eventos_before_update
BEFORE UPDATE ON eventos
FOR EACH ROW
BEGIN
  SET NEW.fecha_actualizacion = NOW();
END$$

-- ============================================================
-- TRIGGERS: asistentes_evento
-- ============================================================
DROP TRIGGER IF EXISTS asistentes_evento_before_update$$
CREATE TRIGGER asistentes_evento_before_update
BEFORE UPDATE ON asistentes_evento
FOR EACH ROW
BEGIN
  SET NEW.fecha_actualizacion = NOW();
END$$

DELIMITER ;

-- ============================================================
-- VERIFICACIÓN: Listar triggers creados
-- ============================================================
SHOW TRIGGERS;

-- ============================================================
-- TRIGGERS COMPLETADOS
-- ============================================================
-- Total de triggers: 6
-- Tablas con auto-actualización: 
--   - usuarios
--   - jugadores
--   - conceptos_pago
--   - pagos
--   - eventos
--   - asistentes_evento
-- ============================================================
