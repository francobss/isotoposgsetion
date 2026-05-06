-- Modificación de tabla asistentes_evento para gestión de asistencias
-- Agrega campos para distinguir entre la confirmación del jugador y la asistencia real

ALTER TABLE asistentes_evento
ADD COLUMN confirmacion_jugador BOOLEAN DEFAULT NULL COMMENT 'Jugador confirma asistencia: TRUE=va, FALSE=no va, NULL=sin confirmar',
ADD COLUMN asistencia_confirmada BOOLEAN DEFAULT NULL COMMENT 'Admin confirma asistencia real: TRUE=asistió, FALSE=no asistió, NULL=sin confirmar';

-- Actualizar registros existentes (si los hay)
-- Por defecto, si asistio=TRUE, consideramos que el jugador confirmó y el admin también
UPDATE asistentes_evento 
SET confirmacion_jugador = asistio,
    asistencia_confirmada = asistio
WHERE asistio IS NOT NULL;
