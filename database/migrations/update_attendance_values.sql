-- ============================================================
-- Migración: Actualizar sistema de valores de asistencia
-- ============================================================
-- Descripción:
-- 0 = Sin confirmación del jugador (valor por defecto)
-- 1 = El jugador confirma que asistirá (desde su pantalla)
-- 2 = Asistió (admin confirma asistencia real)
-- 3 = No asistió (admin confirma que no asistió)
-- ============================================================

USE isotopos;

-- Deshabilitar modo seguro temporalmente
SET SQL_SAFE_UPDATES = 0;

-- 1. Convertir valores existentes al nuevo esquema
-- BOOLEAN FALSE (0) -> 0 (sin confirmación)
-- BOOLEAN TRUE (1) -> 2 (asumimos que era confirmación de asistencia)
-- Valores 2 existentes -> 3 (no asistió)
UPDATE asistentes_evento
SET asistio = CASE
  WHEN asistio = 0 THEN 0  -- Sin confirmación
  WHEN asistio = 1 THEN 1  -- Confirmó asistir
  WHEN asistio = 2 THEN 3  -- No asistió
  ELSE 0
END;

-- 2. Cambiar el tipo de columna de BOOLEAN a TINYINT
ALTER TABLE asistentes_evento 
  MODIFY COLUMN asistio TINYINT DEFAULT 0 
  COMMENT '0=sin confirmación, 1=jugador confirma asistir, 2=asistió, 3=no asistió';

-- 3. Agregar constraint para validar valores permitidos
ALTER TABLE asistentes_evento 
  ADD CONSTRAINT chk_asistio_values 
  CHECK (asistio IN (0, 1, 2, 3));

-- Reactivar modo seguro
SET SQL_SAFE_UPDATES = 1;

-- Verificar cambios
SELECT 
  asistio,
  COUNT(*) as total,
  CASE asistio
    WHEN 0 THEN 'Sin confirmación'
    WHEN 1 THEN 'Jugador confirma asistir'
    WHEN 2 THEN 'Asistió (confirmado por admin)'
    WHEN 3 THEN 'No asistió (confirmado por admin)'
  END as descripcion
FROM asistentes_evento
GROUP BY asistio
ORDER BY asistio;
