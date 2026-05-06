import db from '../config/database.js';
import bcrypt from 'bcrypt';
import { logAction } from '../services/audit.service.js';

/**
 * Función helper: Actualiza automáticamente los estados de pagos vencidos
 * Cambia estado de 'pendiente' o 'parcial' a 'vencido' si fecha_vencimiento < hoy
 */
async function updateOverduePayments() {
  try {
    await db.query(
      `UPDATE pagos p
       JOIN estados_pago ps ON p.estado_id = ps.id
       SET p.estado_id = (SELECT id FROM estados_pago WHERE nombre = 'vencido')
       WHERE ps.nombre IN ('pendiente', 'parcial') 
         AND p.fecha_vencimiento < CURRENT_DATE()`
    );
  } catch (error) {
    console.error('Error actualizando pagos vencidos:', error);
  }
}

/**
 * Función helper: Actualiza el estado de los jugadores basándose en sus pagos
 * - 'debe' si tiene algún pago vencido o parcial
 * - 'al_dia' si no tiene pagos pendientes/vencidos
 */
async function updatePlayerStatuses() {
  try {
    // Actualizar jugadores que deben (tienen pagos vencidos o parciales)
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

    // Actualizar jugadores al día (no tienen pagos pendientes/vencidos/parciales)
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
    console.error('Error actualizando estados de jugadores:', error);
  }
}

/**
 * GET /api/players/me
 * Obtiene información del perfil del jugador autenticado
 */
export const getMyProfile = async (req, res, next) => {
  try {
    // Actualizar pagos vencidos y estados de jugadores
    await updateOverduePayments();
    await updatePlayerStatuses();
    
    const userId = req.user.id;

    // Obtener información del jugador
    const [players] = await db.query(
      `SELECT 
        p.id as player_id,
        p.usuario_id as user_id,
        p.nombre as first_name,
        p.apellido as last_name,
        u.email,
        p.telefono as phone,
        p.posicion as position,
        p.numero_camiseta as jersey_number,
        p.foto_perfil as profile_photo,
        p.fecha_nacimiento as birth_date,
        u.esta_activo as is_active,
        p.fecha_creacion as created_at
      FROM jugadores p
      JOIN usuarios u ON p.usuario_id = u.id
      WHERE p.usuario_id = ?`,
      [userId]
    );

    if (players.length === 0) {
      return res.status(404).json({ error: 'Perfil de jugador no encontrado' });
    }

    const player = players[0];

    // Estadísticas (no depende de asistentes_evento por ahora)
    const stats = {
      totalMatches:   0,
      totalTrainings: 0,
      attendanceRate: 0
    };

    // Obtener estado de pago
    const [paymentStatus] = await db.query(
      `SELECT 
        CASE 
          WHEN COUNT(*) = 0 THEN 'up_to_date'
          WHEN MIN(fecha_vencimiento) < CURRENT_DATE() THEN 'overdue'
          ELSE 'pending'
        END as payment_status
      FROM pagos p
      JOIN estados_pago ps ON p.estado_id = ps.id
      WHERE p.jugador_id = ? AND ps.nombre IN ('pendiente', 'vencido')`,
      [player.player_id]
    );

    const profile = {
      ...player,
      stats,
      payment_status: paymentStatus[0]?.payment_status || 'up_to_date'
    };

    res.json(profile);
  } catch (error) {
    console.error('Error obteniendo perfil del jugador:', error);
    next(error);
  }
};

/**
 * GET /api/players/me/payments
 * Obtiene el historial de pagos del jugador autenticado,
 * incluyendo el valor de la cuota mensual vigente.
 */
export const getMyPayments = async (req, res, next) => {
  try {
    // Actualizar pagos vencidos y estados de jugadores
    await updateOverduePayments();
    await updatePlayerStatuses();
    
    const userId = req.user.id;

    // Obtener jugador_id
    const [players] = await db.query(
      'SELECT id FROM jugadores WHERE usuario_id = ?',
      [userId]
    );

    if (players.length === 0) {
      return res.status(404).json({ error: 'Perfil de jugador no encontrado' });
    }

    const playerId = players[0].id;

    // Valor de la cuota mensual vigente
    const [feeRows] = await db.query(
      'SELECT monto_predeterminado as default_amount FROM conceptos_pago WHERE nombre = "Cuota Mensual" LIMIT 1'
    );
    const monthlyFee = parseFloat(feeRows[0]?.default_amount) || 0;

    // Historial de pagos con datos de período
    const [payments] = await db.query(
      `SELECT
        p.id          AS payment_id,
        pc.nombre     AS concept,
        p.monto       AS amount,
        p.monto_pagado AS paid_amount,
        (p.monto - p.monto_pagado) AS pending_amount,
        p.anio_periodo AS period_year,
        p.mes_periodo AS period_month,
        p.fecha_vencimiento AS due_date,
        p.fecha_pago AS paid_date,
        ps.nombre     AS status,
        ps.color      AS status_color,
        p.metodo_pago AS payment_method
      FROM pagos p
      JOIN conceptos_pago pc ON p.concepto_id = pc.id
      JOIN estados_pago ps ON p.estado_id  = ps.id
      WHERE p.jugador_id = ?
      ORDER BY p.anio_periodo DESC, p.mes_periodo DESC
      LIMIT 12`,
      [playerId]
    );

    res.json({ monthly_fee: monthlyFee, payments });
  } catch (error) {
    console.error('Error obteniendo pagos:', error);
    next(error);
  }
};

/**
 * GET /api/players/me/events
 * Obtiene los próximos eventos para el jugador autenticado
 */
export const getMyEvents = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Obtener jugador_id
    const [players] = await db.query(
      'SELECT id FROM jugadores WHERE usuario_id = ?',
      [userId]
    );

    if (players.length === 0) {
      return res.status(404).json({ error: 'Perfil de jugador no encontrado' });
    }

    const playerId = players[0].id;

    // Obtener próximos eventos con confirmación del jugador
    const [events] = await db.query(
      `SELECT 
        e.id as event_id,
        et.nombre as event_type,
        e.titulo as title,
        DATE(e.fecha_evento) as event_date,
        TIME(e.fecha_evento) as event_time,
        COALESCE(l.nombre, '') as location,
        e.rival as opponent,
        e.notas as notes,
        ae.asistio as player_confirmed
      FROM eventos e
      JOIN tipos_evento et ON e.tipo_id = et.id
      LEFT JOIN ubicaciones l ON e.ubicacion_id = l.id
      LEFT JOIN asistentes_evento ae ON ae.evento_id = e.id AND ae.jugador_id = ?
      WHERE DATE(e.fecha_evento) >= CURRENT_DATE()
      ORDER BY e.fecha_evento ASC
      LIMIT 10`,
      [playerId]
    );

    res.json(events);
  } catch (error) {
    console.error('Error obteniendo eventos:', error);
    next(error);
  }
};

/**
 * GET /api/players/me/attendance
 * Obtiene el registro de asistencias del jugador (últimos 7 días + stats)
 */
export const getMyAttendance = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Obtener jugador_id
    const [players] = await db.query(
      'SELECT id FROM jugadores WHERE usuario_id = ?',
      [userId]
    );

    if (players.length === 0) {
      return res.status(404).json({ error: 'Perfil de jugador no encontrado' });
    }

    const playerId = players[0].id;

    // Generar últimos 7 días
    const weeklyGrid = [];
    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      weeklyGrid.push({
        day: dayNames[date.getDay()],
        date: dateStr,
        attended: false,
        event_type: null
      });
    }

    // Obtener asistencias de los últimos 7 días
    // Solo cuenta asistencias confirmadas por admin (asistio = 2)
    const [attendances] = await db.query(
      `SELECT 
        DATE(e.fecha_evento) as date,
        et.nombre as event_type,
        (ea.asistio = 2) as attended
      FROM asistentes_evento ea
      JOIN eventos e ON ea.evento_id = e.id
      JOIN tipos_evento et ON e.tipo_id = et.id
      WHERE ea.jugador_id = ?
      AND ea.asistio = 2
      AND DATE(e.fecha_evento) BETWEEN DATE_SUB(CURRENT_DATE(), INTERVAL 6 DAY) AND CURRENT_DATE()`,
      [playerId]
    );

    // Mapear asistencias al grid
    attendances.forEach(att => {
      const gridItem = weeklyGrid.find(item => item.date === att.date);
      if (gridItem && att.attended) {
        gridItem.attended = true;
        gridItem.event_type = att.event_type;
      }
    });

    // Calcular estadísticas
    const thisWeek = weeklyGrid.filter(item => item.attended).length;

    // Asistencias del mes actual (solo confirmadas por admin)
    const [monthlyAttendance] = await db.query(
      `SELECT COUNT(*) as total
       FROM asistentes_evento ea
       JOIN eventos e ON ea.evento_id = e.id
       WHERE ea.jugador_id = ?
       AND ea.asistio = 2
       AND MONTH(e.fecha_evento) = MONTH(CURRENT_DATE())
       AND YEAR(e.fecha_evento) = YEAR(CURRENT_DATE())`,
      [playerId]
    );

    const thisMonth = monthlyAttendance[0]?.total || 0;

    // Tasa de asistencia general (basada en confirmaciones de admin)
    const [totalStats] = await db.query(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN asistio = 2 THEN 1 ELSE 0 END) as attended
       FROM asistentes_evento
       WHERE jugador_id = ?
       AND asistio IN (2, 3)`,
      [playerId]
    );

    let rate = 0;
    if (totalStats[0].total > 0) {
      rate = Math.round((totalStats[0].attended / totalStats[0].total) * 100);
    }

    res.json({
      weeklyGrid,
      stats: {
        thisWeek,
        thisMonth,
        rate
      }
    });
  } catch (error) {
    console.error('Error obteniendo asistencias:', error);
    next(error);
  }
};

/**
 * POST /api/players
 * Crea un nuevo jugador en el sistema (solo admin/super_admin)
 * Sistema actualizado:
 * - Login con nombre_usuario (primera letra nombre + apellido)
 * - Password = últimos 4 dígitos del DNI
 * - SIN email, emergency_contact, medical_notes
 */
export const createPlayer = async (req, res, next) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Aceptar nombres en inglés (frontend) o español (compatibilidad)
    const {
      first_name, nombre = first_name,
      last_name, apellido = last_name,
      dni,
      phone, telefono = phone,
      birth_date, fecha_nacimiento = birth_date,
      position, posicion = position,
      jersey_number, numero_camiseta = jersey_number
    } = req.body;
    
    // 1. Validaciones básicas
    if (!nombre || !apellido || !dni) {
      await connection.rollback();
      return res.status(400).json({ 
        error: 'Nombre, apellido y DNI son obligatorios' 
      });
    }
    
    // 2. Generar nombre_usuario automático
    // Formato: primera letra del nombre + apellido completo en minúsculas
    const nombre_usuario = (
      nombre.charAt(0) + apellido
    ).toLowerCase().replace(/\s+/g, '');
    
    // 3. Verificar que nombre_usuario no exista
    const [existingnombre_usuario] = await connection.query(
      'SELECT id FROM usuarios WHERE nombre_usuario = ?',
      [nombre_usuario]
    );
    
    if (existingnombre_usuario.length > 0) {
      await connection.rollback();
      return res.status(409).json({ 
        error: `El nombre_usuario "${nombre_usuario}" ya existe. Verifica el nombre y apellido.` 
      });
    }
    
    // 4. Verificar que DNI sea único
    const [existingDNI] = await connection.query(
      'SELECT id FROM jugadores WHERE dni = ?',
      [dni]
    );
    
    if (existingDNI.length > 0) {
      await connection.rollback();
      return res.status(409).json({ 
        error: 'El DNI ya está registrado' 
      });
    }
    
    // 5. Verificar numero_camiseta único (si se proporciona)
    if (numero_camiseta) {
      const [existingJersey] = await connection.query(
        'SELECT id FROM jugadores WHERE numero_camiseta = ?',
        [numero_camiseta]
      );
      
      if (existingJersey.length > 0) {
        await connection.rollback();
        return res.status(409).json({ 
          error: 'El número de camiseta ya está en uso' 
        });
      }
    }
    
    // 6. Generar contraseña = últimos 4 dígitos del DNI (texto plano)
    const dniStr = dni.toString();
    const password = dniStr.slice(-4); // Últimos 4 dígitos
    
    // 7. Crear usuario con contraseña en texto plano
    const [userResult] = await connection.query(
      `INSERT INTO usuarios (nombre_usuario, hash_contrasena, rol_id, esta_activo)
       VALUES (?, ?, (SELECT id FROM roles WHERE nombre = 'jugador'), TRUE)`,
      [nombre_usuario, password]
    );
    
    const userId = userResult.insertId;
    
    // 8. Obtener estado_id activo
    const [defaultStatus] = await connection.query(
      `SELECT id FROM estados_jugador WHERE nombre = 'activo' LIMIT 1`
    );
    
    const statusId = defaultStatus.length > 0 ? defaultStatus[0].id : 1;
    
    // 9. Crear jugador (SIN email, emergency_contact, notes)
    const [playerResult] = await connection.query(
      `INSERT INTO jugadores (
        usuario_id, nombre, apellido, dni, telefono,
        fecha_nacimiento, posicion, numero_camiseta, estado_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, nombre, apellido, dni, telefono,
        fecha_nacimiento, posicion, numero_camiseta, statusId
      ]
    );
    
    await connection.commit();
    
    // 10. Log de auditoría
    await logAction({
      userId: req.user.id,
      action: 'create_player',
      entityType: 'player',
      entityId: playerResult.insertId,
      description: `Jugador ${nombre} ${apellido} creado`,
      newValues: {
        jugador_id: playerResult.insertId,
        nombre_usuario,
        dni
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    
    // 11. Retornar credenciales
    res.status(201).json({
      message: 'Jugador creado exitosamente',
      player: {
        jugador_id: playerResult.insertId,
        user_id: userId,
        nombre,
        apellido,
        dni,
        nombre_usuario,
        phone: phone || null,
        position: position || null,
        numero_camiseta: numero_camiseta || null
      },
      credentials: {
        username: nombre_usuario,
        password,
        message: 'Guarda estas credenciales. El jugador debe usarlas para iniciar sesión.'
      }
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Error creando jugador:', error);
    next(error);
  } finally {
    connection.release();
  }
};

/**
 * POST /api/players/bulk
 * Crea múltiples jugadores a la vez (solo admin/super_admin)
 * Sistema actualizado: nombre_usuario + DNI, sin email
 */
export const createBulkPlayers = async (req, res, next) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { players } = req.body;
    const results = {
      created: [],
      errors: []
    };
    
    // Obtener el estado_id por defecto
    const [defaultStatus] = await connection.query(
      `SELECT id FROM estados_jugador WHERE nombre = 'activo' LIMIT 1`
    );
    const statusId = defaultStatus.length > 0 ? defaultStatus[0].id : 1;
    
    for (const playerData of players) {
      try {
        // Aceptar nombres en inglés (frontend) o español (compatibilidad)
        const { 
          first_name, nombre = first_name,
          last_name, apellido = last_name,
          dni,
          phone, telefono = phone,
          birth_date, fecha_nacimiento = birth_date,
          position, posicion = position,
          jersey_number, numero_camiseta = jersey_number
        } = playerData;
        
        // Validar campos obligatorios
        if (!nombre || !apellido || !dni) {
          results.errors.push({
            data: playerData,
            error: 'Nombre, apellido y DNI son obligatorios'
          });
          continue;
        }
        
        // Generar nombre_usuario
        const nombre_usuario = (
          nombre.charAt(0) + apellido
        ).toLowerCase().replace(/\s+/g, '');
        
        // Verificar nombre_usuario único
        const [existingnombre_usuario] = await connection.query(
          'SELECT id FROM usuarios WHERE nombre_usuario = ?',
          [nombre_usuario]
        );
        
        if (existingnombre_usuario.length > 0) {
          results.errors.push({
            data: playerData,
            error: `nombre_usuario "${nombre_usuario}" ya existe`
          });
          continue;
        }
        
        // Verificar DNI único
        const [existingDNI] = await connection.query(
          'SELECT id FROM jugadores WHERE dni = ?',
          [dni]
        );
        
        if (existingDNI.length > 0) {
          results.errors.push({
            data: playerData,
            error: `DNI ${dni} ya registrado`
          });
          continue;
        }
        
        // Verificar numero_camiseta único (si se proporciona)
        if (numero_camiseta) {
          const [existingJersey] = await connection.query(
            'SELECT id FROM jugadores WHERE numero_camiseta = ?',
            [numero_camiseta]
          );
          
          if (existingJersey.length > 0) {
            results.errors.push({
              data: playerData,
              error: `Número de camiseta ${numero_camiseta} ya en uso`
            });
            continue;
          }
        }
        
        // Generar contraseña = últimos 4 dígitos del DNI (texto plano)
        const dniStr = dni.toString();
        const password = dniStr.slice(-4);
        
        // Crear usuario con contraseña en texto plano
        const [userResult] = await connection.query(
          `INSERT INTO usuarios (nombre_usuario, hash_contrasena, rol_id, esta_activo)
           VALUES (?, ?, (SELECT id FROM roles WHERE nombre = 'jugador'), TRUE)`,
          [nombre_usuario, password]
        );
        
        const userId = userResult.insertId;
        
        // Crear jugador
        const [playerResult] = await connection.query(
          `INSERT INTO jugadores (
            usuario_id, nombre, apellido, dni, telefono, posicion, numero_camiseta, estado_id
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [userId, nombre, apellido, dni, telefono || null, posicion || null, numero_camiseta || null, statusId]
        );
        
        results.created.push({
          jugador_id: playerResult.insertId,
          nombre_usuario,
          nombre,
          apellido,
          dni
        });
        
      } catch (error) {
        results.errors.push({
          data: playerData,
          error: error.message
        });
      }
    }
    
    await connection.commit();
    
    // Log de auditoría
    await logAction({
      userId: req.user.id,
      action: 'create_bulk_players',
      entityType: 'player',
      description: `Creación masiva: ${results.created.length} jugadores creados, ${results.errors.length} errores`,
      newValues: results,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    
    res.status(201).json({
      message: `${results.created.length} jugadores creados exitosamente`,
      results,
      note: 'Cada jugador usa su nombre_usuario (primera letra + apellido) y contraseña = últimos 4 dígitos del DNI'
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Error en creación masiva de jugadores:', error);
    next(error);
  } finally {
    connection.release();
  }
};

/**
 * PUT /api/players/:id
 * Edita datos básicos de un jugador (solo admin/super_admin)
 */
export const updatePlayer = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const playerId = parseInt(req.params.id, 10);
    if (isNaN(playerId)) {
      return res.status(400).json({ error: 'ID de jugador inválido' });
    }

    // Verificar que el jugador existe
    const [players] = await connection.query(
      'SELECT p.id, p.usuario_id, p.nombre, p.apellido FROM jugadores p WHERE p.id = ?',
      [playerId]
    );
    if (players.length === 0) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }

    const { 
      first_name, nombre = first_name,
      last_name, apellido = last_name,
      phone, telefono = phone,
      birth_date, fecha_nacimiento = birth_date,
      position, posicion = position,
      jersey_number, numero_camiseta = jersey_number
    } = req.body;

    // Verificar numero_camiseta único (excluyendo el jugador actual)
    if (numero_camiseta !== undefined && numero_camiseta !== null && numero_camiseta !== '') {
      const [existingJersey] = await connection.query(
        'SELECT id FROM jugadores WHERE numero_camiseta = ? AND id != ?',
        [numero_camiseta, playerId]
      );
      if (existingJersey.length > 0) {
        await connection.rollback();
        return res.status(409).json({ error: 'El número de camiseta ya está en uso por otro jugador' });
      }
    }

    await connection.query(
      `UPDATE jugadores SET
        nombre           = COALESCE(?, nombre),
        apellido         = COALESCE(?, apellido),
        telefono         = ?,
        posicion         = ?,
        numero_camiseta  = ?,
        fecha_nacimiento = ?
       WHERE id = ?`,
      [
        nombre           || null,
        apellido         || null,
        telefono         ?? null,
        posicion         ?? null,
        (numero_camiseta !== undefined && numero_camiseta !== '') ? numero_camiseta : null,
        fecha_nacimiento ?? null,
        playerId
      ]
    );

    await connection.commit();

    await logAction({
      userId: req.user.id,
      action: 'update_player',
      entityType: 'player',
      entityId: playerId,
      description: `Jugador ID ${playerId} actualizado`,
      newValues: { nombre, apellido, telefono, posicion, numero_camiseta, fecha_nacimiento },
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    // Devolver jugador actualizado
    const [updated] = await db.query(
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
        u.esta_activo as is_active
       FROM jugadores p
       JOIN estados_jugador ps ON p.estado_id = ps.id
       JOIN usuarios u ON p.usuario_id = u.id
       WHERE p.id = ?`,
      [playerId]
    );

    res.json({ message: 'Jugador actualizado correctamente', player: updated[0] });

  } catch (error) {
    await connection.rollback();
    console.error('Error actualizando jugador:', error);
    next(error);
  } finally {
    connection.release();
  }
};

/**
 * PUT /api/players/:id/deactivate
 * Da de baja a un jugador (soft delete): desactiva su acceso sin borrar registros
 */
export const deactivatePlayer = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const playerId = parseInt(req.params.id, 10);
    if (isNaN(playerId)) {
      return res.status(400).json({ error: 'ID de jugador inválido' });
    }

    // Obtener jugador + user_id
    const [players] = await connection.query(
      'SELECT p.id, p.usuario_id, p.nombre, p.apellido, u.esta_activo FROM jugadores p JOIN usuarios u ON p.usuario_id = u.id WHERE p.id = ?',
      [playerId]
    );
    if (players.length === 0) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }
    if (!players[0].esta_activo) {
      return res.status(400).json({ error: 'El jugador ya está dado de baja' });
    }

    const userId = players[0].usuario_id;

    // 1. Desactivar usuario (bloquea el login)
    await connection.query(
      'UPDATE usuarios SET esta_activo = FALSE WHERE id = ?',
      [userId]
    );

    // 2. Cambiar estado del jugador a "inactivo" en estados_jugador
    const [inactivoStatus] = await connection.query(
      `SELECT id FROM estados_jugador WHERE nombre = 'inactivo' LIMIT 1`
    );
    if (inactivoStatus.length > 0) {
      await connection.query(
        'UPDATE jugadores SET estado_id = ? WHERE id = ?',
        [inactivoStatus[0].id, playerId]
      );
    }

    await connection.commit();

    await logAction({
      userId: req.user.id,
      action: 'deactivate_player',
      entityType: 'player',
      entityId: playerId,
      description: `Jugador ${players[0].nombre} ${players[0].apellido} dado de baja`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({ message: `Jugador ${players[0].nombre} ${players[0].apellido} dado de baja correctamente` });

  } catch (error) {
    await connection.rollback();
    console.error('Error dando de baja al jugador:', error);
    next(error);
  } finally {
    connection.release();
  }
};
