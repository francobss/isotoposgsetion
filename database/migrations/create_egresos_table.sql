-- ============================================================
-- TABLA: categorias_egreso (Categorías de egresos/gastos)
-- ============================================================
DROP TABLE IF EXISTS categorias_egreso;
CREATE TABLE categorias_egreso (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT NULL,
  color VARCHAR(7) DEFAULT '#6B7280' COMMENT 'Color hexadecimal para UI',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos iniciales de categorías de egreso
INSERT INTO categorias_egreso (nombre, descripcion, color) VALUES
  ('Arbitraje', 'Pago a árbitros de partidos', '#3B82F6'),
  ('Alquiler Cancha', 'Alquiler de canchas para entrenamientos y partidos', '#10B981'),
  ('Entrenador/DT', 'Pago a entrenadores y cuerpo técnico', '#F59E0B'),
  ('Indumentaria', 'Compra de equipamiento deportivo', '#8B5CF6'),
  ('Transporte', 'Gastos de transporte del equipo', '#EF4444'),
  ('Mantenimiento', 'Mantenimiento de equipamiento e instalaciones', '#6B7280'),
  ('Administrativo', 'Gastos administrativos y de gestión', '#EC4899'),
  ('Otros', 'Otros gastos no categorizados', '#64748B');

-- ============================================================
-- TABLA: egresos (Registro de gastos del club)
-- ============================================================
DROP TABLE IF EXISTS egresos;
CREATE TABLE egresos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  categoria_id INT NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  fecha_egreso DATE NOT NULL,
  metodo_pago VARCHAR(50) NULL COMMENT 'efectivo, transferencia, etc.',
  comprobante VARCHAR(255) NULL COMMENT 'Ruta al archivo de comprobante',
  evento_id INT NULL COMMENT 'Relacionado con un evento específico (opcional)',
  notas TEXT NULL,
  registrado_por INT NOT NULL COMMENT 'Usuario que registró el egreso',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NULL,
  
  INDEX idx_categoria_id (categoria_id),
  INDEX idx_fecha_egreso (fecha_egreso),
  INDEX idx_evento_id (evento_id),
  INDEX idx_registrado_por (registrado_por),
  FOREIGN KEY (categoria_id) REFERENCES categorias_egreso(id),
  FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE SET NULL,
  FOREIGN KEY (registrado_por) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TRIGGER: Actualizar fecha_actualizacion en egresos
-- ============================================================
DROP TRIGGER IF EXISTS egresos_update;
DELIMITER $$
CREATE TRIGGER egresos_update
BEFORE UPDATE ON egresos
FOR EACH ROW
BEGIN
  SET NEW.fecha_actualizacion = NOW();
END$$
DELIMITER ;
