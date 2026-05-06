import db from './database.js';

/**
 * Inicializa la base de datos al arrancar el servidor.
 * Aplica migraciones pendientes e inserta datos semilla.
 */
export async function initializeDatabase() {
  try {
    // ── Columnas de período en pagos ──────────────────────────
    try {
      await db.query('ALTER TABLE pagos ADD COLUMN anio_periodo SMALLINT NULL AFTER fecha_pago');
    } catch (_) { /* ya existe */ }
    try {
      await db.query('ALTER TABLE pagos ADD COLUMN mes_periodo TINYINT NULL AFTER anio_periodo');
    } catch (_) { /* ya existe */ }
    try {
      await db.query('ALTER TABLE pagos ADD INDEX idx_periodo (anio_periodo, mes_periodo)');
    } catch (_) { /* ya existe */ }

    // ── Estados de pago ───────────────────────────────────────────
    await db.query(`INSERT IGNORE INTO estados_pago (nombre, color) VALUES
      ('pendiente','#F59E0B'),('pagado','#10B981'),
      ('vencido','#EF4444'),('parcial','#3B82F6'),('cancelado','#6B7280')`);

    // ── Conceptos de pago ─────────────────────────────────────────
    await db.query(`INSERT IGNORE INTO conceptos_pago (nombre, descripcion, monto_predeterminado, esta_activo) VALUES
      ('Cuota Mensual','Cuota mensual del club',0.00,TRUE),
      ('Indumentaria','Ropa deportiva',0.00,TRUE),
      ('Evento Extra','Torneo o evento especial',0.00,TRUE)`);

    // ── Estados de jugadores ──────────────────────────────────────
    await db.query(`INSERT IGNORE INTO estados_jugador (nombre, color) VALUES
      ('al_dia','#10B981'),('debe','#EF4444'),
      ('inactivo','#6B7280'),('lesionado','#F59E0B')`);

    // ── Tipos de evento ───────────────────────────────────────────
    await db.query(`INSERT IGNORE INTO tipos_evento (nombre) VALUES
      ('partido'),('entrenamiento'),('amistoso'),('torneo')`);

    // ── Estados de evento ─────────────────────────────────────────
    await db.query(`INSERT IGNORE INTO estados_evento (nombre) VALUES
      ('programado'),('jugado'),('cancelado'),('postergado')`);

    console.log('✅ Base de datos inicializada');
  } catch (error) {
    console.error('⚠️  Error en inicializacion de BD:', error.message);
  }
}
