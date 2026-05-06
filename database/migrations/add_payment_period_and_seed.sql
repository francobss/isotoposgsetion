-- ============================================================
-- Migración: Agregar columnas de período y datos iniciales
-- ============================================================

USE isotopos;

-- Agregar columnas period_year y period_month a la tabla payments
ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS period_year SMALLINT NULL COMMENT 'Año de la cuota (ej: 2026)' AFTER paid_date,
  ADD COLUMN IF NOT EXISTS period_month TINYINT NULL COMMENT 'Mes de la cuota (1-12)' AFTER period_year;

-- Índice compuesto para búsqueda rápida por período
ALTER TABLE payments
  ADD INDEX IF NOT EXISTS idx_period (period_year, period_month);

-- ============================================================
-- Datos iniciales: Estados de pago
-- ============================================================
INSERT IGNORE INTO payment_statuses (name, color) VALUES
  ('pendiente',  '#F59E0B'),
  ('pagado',     '#10B981'),
  ('vencido',    '#EF4444'),
  ('parcial',    '#3B82F6'),
  ('cancelado',  '#6B7280');

-- ============================================================
-- Datos iniciales: Conceptos de pago
-- ============================================================
INSERT IGNORE INTO payment_concepts (name, description, default_amount, is_active) VALUES
  ('Cuota Mensual', 'Cuota mensual del club Isótopos FC', 0.00, TRUE),
  ('Indumentaria',  'Ropa y equipamiento deportivo',       0.00, TRUE),
  ('Evento Extra',  'Torneo o evento especial',            0.00, TRUE);

-- ============================================================
-- Datos iniciales: Estados de jugadores
-- ============================================================
INSERT IGNORE INTO player_statuses (name, color) VALUES
  ('al_dia',    '#10B981'),
  ('debe',      '#EF4444'),
  ('inactivo',  '#6B7280'),
  ('lesionado', '#F59E0B');
