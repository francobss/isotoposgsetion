import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import * as dashboardController from '../controllers/dashboard.controller.js';

const router = express.Router();

// Estadísticas para dashboard de admin
router.get('/stats', authenticate, authorize('super_admin', 'admin'), dashboardController.getAdminStats);

// Actividad reciente
router.get('/activity', authenticate, authorize('super_admin', 'admin'), dashboardController.getActivity);

// Gráfico de pagos
router.get('/payments-chart', authenticate, authorize('super_admin', 'admin'), dashboardController.getPaymentsChart);

// Estadísticas de asistencias
router.get('/attendance-stats', authenticate, authorize('super_admin', 'admin'), dashboardController.getAttendanceStats);

// Eventos del mes actual
router.get('/events-current-month', authenticate, authorize('super_admin', 'admin'), dashboardController.getEventsCurrentMonth);

// Resumen financiero (ingresos vs egresos)
router.get('/financial-summary', authenticate, authorize('super_admin', 'admin'), dashboardController.getFinancialSummary);

// Gráfico financiero mensual (ingresos vs egresos por mes)
router.get('/financial-chart', authenticate, authorize('super_admin', 'admin'), dashboardController.getFinancialChart);

// Mantener endpoint legacy (deprecated)
router.get('/admin', authenticate, authorize('super_admin', 'admin'), async (req, res) => {
  try {
    const db = (await import('../config/database.js')).default;
    const [totalPlayers] = await db.query('SELECT COUNT(*) as total FROM jugadores');
    const [playersUpToDate] = await db.query(
      `SELECT COUNT(*) as total FROM jugadores p 
       JOIN estados_jugador ps ON p.estado_id = ps.id 
       WHERE ps.nombre = 'al_dia'`
    );
    
    const [monthlyIncome] = await db.query(
      `SELECT COALESCE(SUM(monto_pagado), 0) as total 
       FROM pagos 
       WHERE MONTH(fecha_pago) = MONTH(CURRENT_DATE()) 
       AND YEAR(fecha_pago) = YEAR(CURRENT_DATE())`
    );

    res.json({
      stats: {
        totalPlayers: totalPlayers[0].total,
        playersUpToDate: playersUpToDate[0].total,
        monthlyIncome: monthlyIncome[0].total
      }
    });
  } catch (error) {
    console.error('Error obteniendo dashboard:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

export default router;
