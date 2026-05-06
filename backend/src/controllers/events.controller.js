import db from '../config/database.js';
import { body, validationResult } from 'express-validator';
import { sendEventNotification } from '../services/email.service.js';

/**
 * GET /api/events
 * Lista eventos futuros, opcionalmente filtrados por tipo
 */
export const listEvents = async (req, res, next) => {
  try {
    const { type } = req.query;
    
    let query = `
      SELECT 
        e.id as event_id,
        et.nombre as event_type,
        e.titulo as title,
        DATE(e.fecha_evento) as event_date,
        TIME(e.fecha_evento) as event_time,
        COALESCE(l.nombre, '') as location,
        e.rival as opponent,
        e.notas as notes,
        e.fecha_creacion
      FROM eventos e
      JOIN tipos_evento et ON e.tipo_id = et.id
      LEFT JOIN ubicaciones l ON e.ubicacion_id = l.id
      WHERE DATE(e.fecha_evento) >= CURRENT_DATE()
    `;

    const params = [];
    
    if (type) {
      query += ' AND et.nombre = ?';
      params.push(type);
    }

    query += ' ORDER BY e.fecha_evento ASC';

    const [events] = await db.query(query, params);

    res.json(events);
  } catch (error) {
    console.error('Error listando eventos:', error);
    next(error);
  }
};

/**
 * POST /api/events
 * Crea un nuevo evento
 */
export const createEvent = async (req, res, next) => {
  try {
    // Validaciones
    await body('event_type')
      .isIn(['partido', 'entrenamiento', 'amistoso', 'torneo'])
      .withMessage('Tipo de evento inválido')
      .run(req);
    
    await body('title')
      .trim()
      .isLength({ min: 3 })
      .withMessage('El título debe tener al menos 3 caracteres')
      .run(req);
    
    await body('event_date')
      .isISO8601()
      .withMessage('Fecha inválida')
      .run(req);
    
    await body('event_time')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Hora inválida (formato HH:MM)')
      .run(req);
    
    await body('location')
      .trim()
      .notEmpty()
      .withMessage('La ubicación es requerida')
      .run(req);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Errores de validación',
        details: errors.array() 
      });
    }

    // Aceptar nombres en inglés (frontend) o español (compatibilidad)
    const { 
      event_type, 
      title, 
      event_date, fecha_evento = event_date,
      event_time, 
      location, 
      opponent, 
      notes 
    } = req.body;

    // Combinar fecha y hora en un DATETIME
    const eventDateTime = `${fecha_evento} ${event_time}:00`;

    // Obtener type_id
    const [eventTypes] = await db.query(
      'SELECT id FROM tipos_evento WHERE nombre = ?',
      [event_type]
    );

    if (eventTypes.length === 0) {
      return res.status(400).json({ error: 'Tipo de evento no válido' });
    }

    const typeId = eventTypes[0].id;

    // Obtener o crear ubicación
    let locationId = null;
    const [existingLocation] = await db.query(
      'SELECT id FROM ubicaciones WHERE nombre = ?',
      [location]
    );

    if (existingLocation.length > 0) {
      locationId = existingLocation[0].id;
    } else {
      const [locationResult] = await db.query(
        'INSERT INTO ubicaciones (nombre) VALUES (?)',
        [location]
      );
      locationId = locationResult.insertId;
    }

    // Obtener status_id para "programado"
    const [statuses] = await db.query(
      'SELECT id FROM estados_evento WHERE nombre = ?',
      ['programado']
    );
    const statusId = statuses[0].id;

    // Insertar evento
    const [result] = await db.query(
      `INSERT INTO eventos (tipo_id, estado_id, titulo, fecha_evento, ubicacion_id, rival, notas, creado_por)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [typeId, statusId, title, eventDateTime, locationId, opponent || null, notes || null, req.user.id]
    );

    // Registrar en audit log
    await db.query(
      `INSERT INTO logs_auditoria (usuario_id, accion, tipo_entidad, entidad_id, descripcion)
       VALUES (?, 'create', 'event', ?, ?)`,
      [req.user.id, result.insertId, `Evento creado: ${title}`]
    );

    // Obtener el evento creado
    const [newEvent] = await db.query(
      `SELECT 
        e.id as event_id,
        et.nombre as event_type,
        e.titulo as title,
        DATE(e.fecha_evento) as event_date,
        TIME(e.fecha_evento) as event_time,
        l.nombre as location,
        e.rival as opponent,
        e.notas as notes,
        e.fecha_creacion
      FROM eventos e
      JOIN tipos_evento et ON e.tipo_id = et.id
      LEFT JOIN ubicaciones l ON e.ubicacion_id = l.id
      WHERE e.id = ?`,
      [result.insertId]
    );

    // Repetición semanal (solo para entrenamientos)
    if (event_type === 'entrenamiento' && req.body.repeat_weekly_until) {
      const untilDate = new Date(req.body.repeat_weekly_until + 'T23:59:59');
      const allEvents = [newEvent[0]];

      let nextDate = new Date(fecha_evento + 'T12:00:00');
      nextDate.setDate(nextDate.getDate() + 7);

      while (nextDate <= untilDate) {
        const y = nextDate.getFullYear();
        const m = String(nextDate.getMonth() + 1).padStart(2, '0');
        const d = String(nextDate.getDate()).padStart(2, '0');
        const nextDateTime = `${y}-${m}-${d} ${event_time}:00`;

        const [nextResult] = await db.query(
          `INSERT INTO eventos (tipo_id, estado_id, titulo, fecha_evento, ubicacion_id, rival, notas, creado_por)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [typeId, statusId, title, nextDateTime, locationId, opponent || null, notes || null, req.user.id]
        );

        const [nextArr] = await db.query(
          `SELECT e.id as event_id, et.nombre as event_type, e.titulo as title,
            DATE(e.fecha_evento) as event_date, TIME(e.fecha_evento) as event_time,
            COALESCE(l.nombre, '') as location, e.rival as opponent, e.notas as notes, e.fecha_creacion
           FROM eventos e
           JOIN tipos_evento et ON e.tipo_id = et.id
           LEFT JOIN ubicaciones l ON e.ubicacion_id = l.id
           WHERE e.id = ?`,
          [nextResult.insertId]
        );

        allEvents.push(nextArr[0]);
        nextDate.setDate(nextDate.getDate() + 7);
      }

      // Enviar notificación por email
      sendEventNotification({
        titulo: title,
        fecha_evento: fecha_evento,
        event_time,
        location,
        rival: opponent,
        notas: notes
      }).catch(err => console.error('Error enviando notificación:', err));

      return res.status(201).json({ events: allEvents, created: allEvents.length });
    }

    // Enviar notificación por email
    sendEventNotification({
      titulo: title,
      fecha_evento: fecha_evento,
      event_time,
      location,
      rival: opponent,
      notas: notes
    }).catch(err => console.error('Error enviando notificación:', err));

    res.status(201).json(newEvent[0]);
  } catch (error) {
    console.error('Error creando evento:', error);
    next(error);
  }
};

/**
 * DELETE /api/events/:eventId
 * Elimina un evento (solo admins)
 */
export const deleteEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    // Verificar que el evento existe
    const [events] = await db.query(
      'SELECT id, titulo FROM eventos WHERE id = ?',
      [eventId]
    );

    if (events.length === 0) {
      return res.status(404).json({ error: 'Evento no encontrado' });
    }

    const eventTitle = events[0].titulo;

    // Eliminar asistencias asociadas primero (integridad referencial)
    await db.query('DELETE FROM asistentes_evento WHERE evento_id = ?', [eventId]);

    // Eliminar el evento
    await db.query('DELETE FROM eventos WHERE id = ?', [eventId]);

    // Registrar en audit log
    await db.query(
      `INSERT INTO logs_auditoria (usuario_id, accion, tipo_entidad, entidad_id, descripcion)
       VALUES (?, 'delete', 'event', ?, ?)`,
      [req.user.id, eventId, `Evento eliminado: ${eventTitle}`]
    );

    res.json({ 
      message: 'Evento eliminado correctamente',
      event_id: eventId 
    });
  } catch (error) {
    console.error('Error eliminando evento:', error);
    next(error);
  }
};

/**
 * Validaciones para crear evento
 */
export const createEventValidation = [
  body('event_type')
    .isIn(['partido', 'entrenamiento', 'amistoso', 'torneo'])
    .withMessage('Tipo de evento inválido'),
  body('title')
    .trim()
    .isLength({ min: 3 })
    .withMessage('El título debe tener al menos 3 caracteres'),
  body('event_date')
    .isISO8601()
    .withMessage('Fecha inválida'),
  body('event_time')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Hora inválida (formato HH:MM)'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('La ubicación es requerida')
];

/**
 * POST /api/events/:eventId/attendance
 * Jugador confirma su asistencia a un evento
 * 
 * Valores de asistencia:
 * 0 = Sin confirmación (por defecto)
 * 1 = Jugador confirma que SÍ asistirá
 * -1 = Jugador confirma que NO asistirá
 * 2 = Asistió (confirmado por admin)
 * 3 = No asistió (confirmado por admin)
 */
export const confirmAttendance = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { attending } = req.body; // true = confirma asistir, false = confirma que NO asistirá
    const userId = req.user.id;

    // Obtener jugador_id desde usuario_id
    const [players] = await db.query(
      'SELECT id FROM jugadores WHERE usuario_id = ?',
      [userId]
    );

    if (players.length === 0) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }

    const playerId = players[0].id;

    // Valores: 1 = jugador confirma SÍ, -1 = jugador confirma NO
    const attendanceValue = attending ? 1 : -1;
    
    await db.query(
      `INSERT INTO asistentes_evento (evento_id, jugador_id, asistio)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE asistio = ?`,
      [eventId, playerId, attendanceValue, attendanceValue]
    );

    res.json({ 
      message: attending ? 'Confirmaste que asistirás' : 'Confirmaste que no asistirás',
      attending,
      status: attendanceValue
    });
  } catch (error) {
    console.error('Error confirmando asistencia:', error);
    next(error);
  }
};

/**
 * PUT /api/events/:eventId/attendance/:playerId
 * Admin confirma la asistencia real de un jugador
 * 
 * Valores de asistencia:
 * 0 = Sin confirmación (por defecto)
 * 1 = Jugador confirma que asistirá
 * 2 = Asistió (confirmado por admin)
 * 3 = No asistió (confirmado por admin)
 */
export const confirmRealAttendance = async (req, res, next) => {
  try {
    const { eventId, playerId } = req.params;
    const { attended } = req.body; // true = asistió, false = no asistió, null = resetear a sin confirmación

    // Convertir a valores numéricos según el nuevo esquema
    let attendanceValue;
    if (attended === null || attended === undefined) {
      attendanceValue = 0; // Sin confirmación
    } else if (attended === true) {
      attendanceValue = 2; // Asistió (confirmado por admin)
    } else {
      attendanceValue = 3; // No asistió (confirmado por admin)
    }

    // Insertar o actualizar asistencia confirmada por admin
    await db.query(
      `INSERT INTO asistentes_evento (evento_id, jugador_id, asistio)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE asistio = ?`,
      [eventId, playerId, attendanceValue, attendanceValue]
    );

    res.json({ 
      message: 'Asistencia confirmada por administrador',
      attended,
      status: attendanceValue
    });
  } catch (error) {
    console.error('Error confirmando asistencia real:', error);
    next(error);
  }
};

/**
 * GET /api/events/:eventId/attendance
 * Obtiene lista de asistencias para un evento (TODOS los jugadores activos)
 */
export const getEventAttendance = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    // Traer TODOS los jugadores activos, con LEFT JOIN para ver si confirmaron/asistieron
    const [attendances] = await db.query(
      `SELECT 
        j.id as player_id,
        j.nombre as first_name,
        j.apellido as last_name,
        j.numero_camiseta as jersey_number,
        a.asistio as attendance_status,
        a.notas as notes
      FROM jugadores j
      JOIN estados_jugador ep ON j.estado_id = ep.id
      LEFT JOIN asistentes_evento a ON (a.jugador_id = j.id AND a.evento_id = ?)
      WHERE ep.nombre != 'inactivo'
      ORDER BY j.apellido, j.nombre`,
      [eventId]
    );

    res.json(attendances);
  } catch (error) {
    console.error('Error obteniendo asistencias:', error);
    next(error);
  }
};
