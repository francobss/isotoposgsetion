import express from 'express';
import db from '../config/database.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import * as playersController from '../controllers/players.controller.js';
import { createPlayerValidator, createBulkPlayersValidator } from '../validators/players.validator.js';

const router = express.Router();

/**
 * Helper: Actualizar pagos vencidos y estados de jugadores
 */
async function updatePaymentStatuses() {
  try {
    // Actualizar pagos vencidos
    await db.query(
      `UPDATE pagos p
       JOIN estados_pago ps ON p.estado_id = ps.id
       SET p.estado_id = (SELECT id FROM estados_pago WHERE nombre = 'vencido')
       WHERE ps.nombre IN ('pendiente', 'parcial') 
         AND p.fecha_vencimiento < CURRENT_DATE()`
    );

    // Actualizar estados de jugadores
    await db.query(
      `UPDATE jugadores j
       SET j.estado_id = (SELECT id FROM estados_jugador WHERE nombre = 'debe')
       WHERE j.id IN (
         SELECT DISTINCT p.jugador_id
         FROM pagos p
         JOIN estados_pago ps ON p.estado_id = ps.id
         WHERE ps.nombre IN ('vencido', 'parcial', 'pendiente')
       )
       AND j.estado_id = (SELECT id FROM estados_jugador WHERE nombre = 'al_dia')`
    );

    await db.query(
      `UPDATE jugadores j
       SET j.estado_id = (SELECT id FROM estados_jugador WHERE nombre = 'al_dia')
       WHERE j.id NOT IN (
         SELECT DISTINCT p.jugador_id
         FROM pagos p
         JOIN estados_pago ps ON p.estado_id = ps.id
         WHERE ps.nombre IN ('vencido', 'parcial', 'pendiente')
       )
       AND j.estado_id != (SELECT id FROM estados_jugador WHERE nombre = 'inactivo')
       AND j.estado_id != (SELECT id FROM estados_jugador WHERE nombre = 'lesionado')`
    );
  } catch (error) {
    console.error('Error actualizando estados:', error);
  }
}

// Endpoints para jugadores (self-service)
router.get('/me', authenticate, playersController.getMyProfile);
router.get('/me/payments', authenticate, playersController.getMyPayments);
router.get('/me/events', authenticate, playersController.getMyEvents);
router.get('/me/attendance', authenticate, playersController.getMyAttendance);

// Endpoint para admins - listar todos los jugadores activos
router.get('/', authenticate, authorize('super_admin', 'admin'), async (req, res) => {
  try {
    // Actualizar estados antes de obtener la lista
    await updatePaymentStatuses();
    
    const [players] = await db.query(
      `SELECT 
        p.id,
        p.nombre as first_name,
        p.apellido as last_name,
        p.dni,
        p.telefono as phone,
        p.fecha_nacimiento as birth_date,
        p.posicion as position,
        p.numero_camiseta as jersey_number,
        p.estado_id,
        ps.nombre as status_name, 
        ps.color as status_color, 
        u.email, 
        u.nombre_usuario as username, 
        u.esta_activo as is_active,
        p.fecha_creacion as created_at
       FROM jugadores p
       JOIN estados_jugador ps ON p.estado_id = ps.id
       JOIN usuarios u ON p.usuario_id = u.id
       WHERE u.esta_activo = TRUE
       ORDER BY p.apellido, p.nombre`
    );
    res.json(players);
  } catch (error) {
    console.error('Error obteniendo jugadores:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Endpoint para admins - crear nuevo jugador
router.post(
  '/',
  authenticate,
  authorize('super_admin', 'admin'),
  createPlayerValidator,
  validateRequest,
  playersController.createPlayer
);

// Endpoint para admins - crear múltiples jugadores
router.post(
  '/bulk',
  authenticate,
  authorize('super_admin', 'admin'),
  createBulkPlayersValidator,
  validateRequest,
  playersController.createBulkPlayers
);

// Endpoint para admins - editar datos de un jugador
router.put(
  '/:id',
  authenticate,
  authorize('super_admin', 'admin'),
  playersController.updatePlayer
);

// Endpoint para admins - dar de baja a un jugador (soft delete)
router.put(
  '/:id/deactivate',
  authenticate,
  authorize('super_admin', 'admin'),
  playersController.deactivatePlayer
);

export default router;
