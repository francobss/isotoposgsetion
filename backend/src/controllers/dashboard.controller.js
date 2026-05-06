import db from '../config/database.js';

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
 * GET /api/dashboard/stats
 * Obtiene estadísticas generales para el dashboard de admin
 */
export const getAdminStats = async (req, res, next) => {
  try {
    // Actualizar pagos vencidos y estados de jugadores antes de calcular estadísticas
    await updateOverduePayments();
    await updatePlayerStatuses();
    
    // Total jugadores
    const [totalPlayersResult] = await db.query(
      'SELECT COUNT(*) as total FROM jugadores'
    );
    const totalPlayers = totalPlayersResult[0].total;

    // Jugadores activos/inactivos (basado en el campo is_active de users)
    const [activeStatusResult] = await db.query(
      `SELECT 
        SUM(CASE WHEN u.esta_activo = TRUE THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN u.esta_activo = FALSE THEN 1 ELSE 0 END) as inactive
      FROM jugadores p
      JOIN usuarios u ON p.usuario_id = u.id`
    );
    const activePlayers = activeStatusResult[0].active || 0;
    const inactivePlayers = activeStatusResult[0].inactive || 0;

    // Jugadores agregados este mes
    const [playersThisMonthResult] = await db.query(
      `SELECT COUNT(*) as total FROM jugadores 
       WHERE MONTH(fecha_creacion) = MONTH(CURRENT_DATE()) 
       AND YEAR(fecha_creacion) = YEAR(CURRENT_DATE())`
    );
    const playersThisMonth = playersThisMonthResult[0].total;

    // Pagos del mes actual
    const [paymentsResult] = await db.query(
      `SELECT 
        COALESCE(SUM(monto), 0) as total,
        SUM(CASE WHEN ps.nombre = 'pagado' THEN 1 ELSE 0 END) as paid,
        SUM(CASE WHEN ps.nombre = 'pendiente' THEN 1 ELSE 0 END) as pending
      FROM pagos p
      JOIN estados_pago ps ON p.estado_id = ps.id
      WHERE MONTH(fecha_vencimiento) = MONTH(CURRENT_DATE())
      AND YEAR(fecha_vencimiento) = YEAR(CURRENT_DATE())`
    );
    const paymentsThisMonth = {
      total: parseFloat(paymentsResult[0].total) || 0,
      paid: paymentsResult[0].paid || 0,
      pending: paymentsResult[0].pending || 0,
      target: totalPlayers // Target es el total de jugadores
    };

    // Eventos próximos (próximos 7 días)
    const [upcomingEventsResult] = await db.query(
      `SELECT COUNT(*) as total FROM eventos
       WHERE DATE(fecha_evento) BETWEEN CURRENT_DATE() AND DATE_ADD(CURRENT_DATE(), INTERVAL 7 DAY)`
    );
    const upcomingEvents = upcomingEventsResult[0].total;

    // Deuda total (pagos vencidos)
    const [debtResult] = await db.query(
      `SELECT 
        COALESCE(SUM(monto - monto_pagado), 0) as totalDebt,
        COUNT(DISTINCT player_id) as playersInDebt
      FROM pagos p
      JOIN estados_pago ps ON p.estado_id = ps.id
      WHERE ps.nombre = 'vencido'`
    );
    const totalDebt = parseFloat(debtResult[0].totalDebt) || 0;
    const playersInDebt = debtResult[0].playersInDebt || 0;

    res.json({
      totalPlayers,
      activePlayers,
      inactivePlayers,
      playersThisMonth,
      paymentsThisMonth,
      upcomingEvents,
      totalDebt,
      playersInDebt
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    next(error);
  }
};

/**
 * GET /api/dashboard/activity
 * Obtiene las últimas 10 actividades del sistema
 */
export const getActivity = async (req, res, next) => {
  try {
    const [logs] = await db.query(
      `SELECT 
        al.accion,
        al.tipo_entidad,
        al.description,
        al.fecha_creacion as timestamp,
        u.email as user_email
      FROM logs_auditoria al
      JOIN usuarios u ON al.usuario_id = u.id
      ORDER BY al.fecha_creacion DESC
      LIMIT 10`
    );

    // Mapear las acciones a tipos e iconos
    const activities = logs.map(log => {
      let type = 'info';
      let icon = 'Activity';
      let message = log.description || `${log.action} en ${log.entity_type}`;

      // Mapeo de acciones
      switch (log.action) {
        case 'login':
          type = 'auth';
          icon = 'LogIn';
          message = `${log.user_email} inició sesión`;
          break;
        case 'create':
          if (log.entity_type === 'player') {
            type = 'player';
            icon = 'UserPlus';
            message = log.description || 'Nuevo jugador registrado';
          } else if (log.entity_type === 'payment') {
            type = 'payment';
            icon = 'DollarSign';
            message = log.description || 'Nuevo pago registrado';
          } else if (log.entity_type === 'event') {
            type = 'event';
            icon = 'Calendar';
            message = log.description || 'Nuevo evento creado';
          }
          break;
        case 'update':
          if (log.entity_type === 'player') {
            type = 'player';
            icon = 'UserCheck';
            message = log.description || 'Jugador actualizado';
          } else if (log.entity_type === 'payment') {
            type = 'payment';
            icon = 'CheckCircle';
            message = log.description || 'Pago actualizado';
          }
          break;
        default:
          message = log.description || `${log.action} en ${log.entity_type}`;
      }

      return {
        type,
        icon,
        message,
        timestamp: log.timestamp,
        relativeTime: getRelativeTime(new Date(log.timestamp))
      };
    });

    res.json(activities);
  } catch (error) {
    console.error('Error obteniendo actividad:', error);
    next(error);
  }
};

/**
 * GET /api/dashboard/payments-chart
 * Obtiene datos para el gráfico de pagos del año actual
 */
export const getPaymentsChart = async (req, res, next) => {
  try {
    const [paymentsData] = await db.query(
      `SELECT 
        MONTH(fecha_vencimiento) as month,
        ps.nombre as status_name,
        COUNT(*) as count,
        COALESCE(SUM(monto_pagado), 0) as paid_total,
        COALESCE(SUM(monto - monto_pagado), 0) as pending_total
      FROM pagos p
      JOIN estados_pago ps ON p.estado_id = ps.id
      WHERE YEAR(fecha_vencimiento) = YEAR(CURRENT_DATE())
      GROUP BY MONTH(fecha_vencimiento), ps.nombre
      ORDER BY month`
    );

    // Inicializar arrays con 12 meses
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const paid = new Array(12).fill(0);
    const pending = new Array(12).fill(0);
    const amountsPaid = new Array(12).fill(0);
    const amountsPending = new Array(12).fill(0);

    // Llenar los datos
    paymentsData.forEach(row => {
      const monthIndex = row.month - 1; // Convertir de 1-12 a 0-11
      if (monthIndex >= 0 && monthIndex < 12) {
        // Contar pagos efectivamente pagados (incluye pagado y parcial)
        if (row.status_name === 'pagado' || row.status_name === 'parcial') {
          paid[monthIndex] += row.count;
          amountsPaid[monthIndex] += parseFloat(row.paid_total);
        }
        // Contar pagos pendientes o vencidos
        if (row.status_name === 'pendiente' || row.status_name === 'vencido' || row.status_name === 'parcial') {
          pending[monthIndex] += row.count;
          amountsPending[monthIndex] += parseFloat(row.pending_total);
        }
      }
    });

    res.json({
      months: monthNames,
      paid,
      pending,
      amounts: {
        paid: amountsPaid,
        pending: amountsPending
      }
    });
  } catch (error) {
    console.error('Error obteniendo datos de gráfico:', error);
    next(error);
  }
};

/**
 * Función auxiliar para calcular tiempo relativo
 */
function getRelativeTime(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Justo ahora';
  if (diffMins < 60) return `Hace ${diffMins} minuto${diffMins > 1 ? 's' : ''}`;
  if (diffHours < 24) return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 7) return `Hace ${diffDays} días`;
  if (diffDays < 30) return `Hace ${Math.floor(diffDays / 7)} semana${Math.floor(diffDays / 7) > 1 ? 's' : ''}`;
  return `Hace ${Math.floor(diffDays / 30)} mes${Math.floor(diffDays / 30) > 1 ? 'es' : ''}`;
}

/**
 * GET /api/dashboard/attendance-stats
 * Obtiene estadísticas de asistencias a eventos
 * 
 * Valores de asistencia:
 * 0 = Sin confirmación (por defecto)
 * 1 = Jugador confirma que asistirá
 * 2 = Asistió (confirmado por admin)
 * 3 = No asistió (confirmado por admin)
 */
export const getAttendanceStats = async (req, res, next) => {
  try {
    const { event_id } = req.query;

    // Construir filtros base
    let whereConditions = `WHERE YEAR(e.fecha_evento) = YEAR(CURRENT_DATE())
        AND MONTH(e.fecha_evento) = MONTH(CURRENT_DATE())`;
    
    // Si se especifica un evento, filtrar por ese evento
    if (event_id) {
      whereConditions += ` AND e.id = ${db.escape(event_id)}`;
    }

    // Estadísticas de asistencias del mes actual (o de un evento específico)
    const [attendanceResult] = await db.query(
      `SELECT 
        SUM(CASE WHEN a.asistio = 2 THEN 1 ELSE 0 END) as attended,
        SUM(CASE WHEN a.asistio = 3 THEN 1 ELSE 0 END) as not_attended,
        SUM(CASE WHEN a.asistio = 1 THEN 1 ELSE 0 END) as confirmed,
        COUNT(DISTINCT e.id) as total_events
      FROM eventos e
      LEFT JOIN asistentes_evento a ON e.id = a.evento_id
      ${whereConditions}`
    );

    const attended = parseInt(attendanceResult[0].attended) || 0;
    const notAttended = parseInt(attendanceResult[0].not_attended) || 0;
    const confirmed = parseInt(attendanceResult[0].confirmed) || 0;
    const totalEvents = parseInt(attendanceResult[0].total_events) || 0;

    // Promedio de asistencia por evento (solo eventos con asistencia confirmada por admin)
    let avgWhereConditions = `WHERE a.asistio = 2
           AND YEAR(e.fecha_evento) = YEAR(CURRENT_DATE())
           AND MONTH(e.fecha_evento) = MONTH(CURRENT_DATE())`;
    
    if (event_id) {
      avgWhereConditions += ` AND e.id = ${db.escape(event_id)}`;
    }

    const [avgResult] = await db.query(
      `SELECT AVG(attendance_count) as average
       FROM (
         SELECT e.id, COUNT(*) as attendance_count
         FROM eventos e
         JOIN asistentes_evento a ON e.id = a.evento_id
         ${avgWhereConditions}
         GROUP BY e.id
       ) as sub`
    );

    res.json({
      attended,
      notAttended,
      confirmed,
      totalEvents,
      averagePerEvent: parseFloat(avgResult[0].average) || 0,
      attendanceRate: attended + notAttended > 0 
        ? Math.round((attended / (attended + notAttended)) * 100) 
        : 0
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas de asistencias:', error);
    next(error);
  }
};

/**
 * GET /api/dashboard/events-current-month
 * Obtiene la lista de eventos del mes actual
 */
export const getEventsCurrentMonth = async (req, res, next) => {
  try {
    const [events] = await db.query(
      `SELECT 
        e.id,
        e.titulo as title,
        e.fecha_evento as event_date,
        te.nombre as event_type,
        u.nombre as location,
        (SELECT COUNT(*) FROM asistentes_evento WHERE evento_id = e.id AND asistio = 2) as attended,
        (SELECT COUNT(*) FROM asistentes_evento WHERE evento_id = e.id AND asistio = 3) as not_attended
      FROM eventos e
      LEFT JOIN tipos_evento te ON e.tipo_id = te.id
      LEFT JOIN ubicaciones u ON e.ubicacion_id = u.id
      WHERE YEAR(e.fecha_evento) = YEAR(CURRENT_DATE())
        AND MONTH(e.fecha_evento) = MONTH(CURRENT_DATE())
      ORDER BY e.fecha_evento ASC`
    );

    res.json(events);
  } catch (error) {
    console.error('Error obteniendo eventos del mes:', error);
    next(error);
  }
};

/**
 * GET /api/dashboard/financial-summary
 * Obtiene resumen financiero: ingresos vs egresos
 */
export const getFinancialSummary = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const currentYear = year || new Date().getFullYear();
    const currentMonth = month || (new Date().getMonth() + 1);

    // Total ingresos (pagos recibidos) del mes
    const [incomeResult] = await db.query(
      `SELECT COALESCE(SUM(monto_pagado), 0) as total
       FROM pagos
       WHERE YEAR(fecha_pago) = ? AND MONTH(fecha_pago) = ?
         AND monto_pagado > 0`,
      [currentYear, currentMonth]
    );

    // Total egresos del mes
    const [expenseResult] = await db.query(
      `SELECT COALESCE(SUM(monto), 0) as total
       FROM egresos
       WHERE YEAR(fecha_egreso) = ? AND MONTH(fecha_egreso) = ?`,
      [currentYear, currentMonth]
    );

    // Balance total acumulado (todos los tiempos)
    const [totalIncomeResult] = await db.query(
      `SELECT COALESCE(SUM(monto_pagado), 0) as total
       FROM pagos
       WHERE monto_pagado > 0 AND fecha_pago IS NOT NULL`
    );

    const [totalExpenseResult] = await db.query(
      `SELECT COALESCE(SUM(monto), 0) as total
       FROM egresos`
    );

    const income = parseFloat(incomeResult[0].total) || 0;
    const expenses = parseFloat(expenseResult[0].total) || 0;
    const balance = income - expenses; // Balance del mes

    const totalIncome = parseFloat(totalIncomeResult[0].total) || 0;
    const totalExpenses = parseFloat(totalExpenseResult[0].total) || 0;
    const totalBalance = totalIncome - totalExpenses; // Balance acumulado total

    // Egresos por categoría del mes
    const [expensesByCategory] = await db.query(
      `SELECT 
        c.nombre as category,
        c.color,
        COALESCE(SUM(e.monto), 0) as total
       FROM categorias_egreso c
       LEFT JOIN egresos e ON c.id = e.categoria_id 
         AND YEAR(e.fecha_egreso) = ? 
         AND MONTH(e.fecha_egreso) = ?
       GROUP BY c.id, c.nombre, c.color
       ORDER BY total DESC`,
      [currentYear, currentMonth]
    );

    res.json({
      income,
      expenses,
      balance,
      totalIncome,
      totalExpenses,
      totalBalance, // Dinero total en caja (acumulado)
      month: currentMonth,
      year: currentYear,
      expensesByCategory: expensesByCategory.filter(e => e.total > 0)
    });
  } catch (error) {
    console.error('Error obteniendo resumen financiero:', error);
    next(error);
  }
};

/**
 * GET /api/dashboard/financial-chart
 * Obtiene datos para gráfico mensual de ingresos vs egresos
 */
export const getFinancialChart = async (req, res, next) => {
  try {
    const currentYear = new Date().getFullYear();
    
    // Ingresos por mes
    const [incomeData] = await db.query(
      `SELECT 
        MONTH(fecha_pago) as month,
        COALESCE(SUM(monto_pagado), 0) as total
      FROM pagos
      WHERE YEAR(fecha_pago) = ? AND monto_pagado > 0 AND fecha_pago IS NOT NULL
      GROUP BY MONTH(fecha_pago)
      ORDER BY month`,
      [currentYear]
    );

    // Egresos por mes
    const [expenseData] = await db.query(
      `SELECT 
        MONTH(fecha_egreso) as month,
        COALESCE(SUM(monto), 0) as total
      FROM egresos
      WHERE YEAR(fecha_egreso) = ?
      GROUP BY MONTH(fecha_egreso)
      ORDER BY month`,
      [currentYear]
    );

    // Inicializar arrays con 12 meses
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const income = new Array(12).fill(0);
    const expenses = new Array(12).fill(0);

    // Llenar datos de ingresos
    incomeData.forEach(row => {
      const monthIndex = row.month - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        income[monthIndex] = parseFloat(row.total) || 0;
      }
    });

    // Llenar datos de egresos
    expenseData.forEach(row => {
      const monthIndex = row.month - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        expenses[monthIndex] = parseFloat(row.total) || 0;
      }
    });

    res.json({
      months: monthNames,
      income,
      expenses,
      year: currentYear
    });
  } catch (error) {
    console.error('Error obteniendo gráfico financiero:', error);
    next(error);
  }
};
