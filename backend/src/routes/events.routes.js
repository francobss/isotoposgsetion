import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import * as eventsController from '../controllers/events.controller.js';

const router = express.Router();

// Listar eventos (todos los usuarios autenticados)
router.get('/', authenticate, eventsController.listEvents);

// Crear evento (solo admins)
router.post('/', authenticate, authorize('super_admin', 'admin'), eventsController.createEvent);

// Eliminar evento (solo admins)
router.delete('/:eventId', authenticate, authorize('super_admin', 'admin'), eventsController.deleteEvent);

// Confirmar asistencia (jugador)
router.post('/:eventId/attendance', authenticate, eventsController.confirmAttendance);

// Obtener lista de asistencias de un evento
router.get('/:eventId/attendance', authenticate, eventsController.getEventAttendance);

// Confirmar asistencia real (admin)
router.put('/:eventId/attendance/:playerId', authenticate, authorize('super_admin', 'admin'), eventsController.confirmRealAttendance);

export default router;
