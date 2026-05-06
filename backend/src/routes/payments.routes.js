import express from 'express';
import db from '../config/database.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// ──────────────────────────────────────────────
// GET /api/payments/monthly-fee
// Cualquier usuario autenticado puede ver el valor de la cuota
// ──────────────────────────────────────────────
router.get('/monthly-fee', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, monto_predeterminado as amount FROM conceptos_pago WHERE nombre = "Cuota Mensual" LIMIT 1'
    );
    res.json({ amount: parseFloat(rows[0]?.amount) || 0 });
  } catch (error) {
    console.error('Error obteniendo cuota mensual:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// ──────────────────────────────────────────────
// PUT /api/payments/monthly-fee
// Solo admin: actualizar el valor de la cuota mensual
// ──────────────────────────────────────────────
router.put('/monthly-fee', authenticate, authorize('super_admin', 'admin'), async (req, res) => {
  try {
    const amount = parseFloat(req.body.amount);
    if (isNaN(amount) || amount < 0) {
      return res.status(400).json({ error: 'Monto inválido' });
    }
    const [result] = await db.query(
      'UPDATE conceptos_pago SET monto_predeterminado = ? WHERE nombre = "Cuota Mensual"',
      [amount]
    );
    if (result.affectedRows === 0) {
      await db.query(
        'INSERT INTO conceptos_pago (name, description, monto_predeterminado, is_active) VALUES ("Cuota Mensual","Cuota mensual del club",?,TRUE)',
        [amount]
      );
    }
    res.json({ amount });
  } catch (error) {
    console.error('Error actualizando cuota mensual:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// ──────────────────────────────────────────────
// GET /api/payments
// Admin: lista todos los pagos con filtros opcionales
// ──────────────────────────────────────────────
router.get('/', authenticate, authorize('super_admin', 'admin'), async (req, res) => {
  try {
    const { year, month, status, player_id } = req.query;

    let query = `
      SELECT
        p.id, 
        p.jugador_id AS player_id,
        pl.nombre AS first_name, 
        pl.apellido AS last_name,
        pc.nombre AS concept_name,
        p.monto AS amount,
        p.monto_pagado AS paid_amount,
        (p.monto - p.monto_pagado) AS pending_amount,
        p.anio_periodo AS period_year,
        p.mes_periodo AS period_month,
        ps.nombre AS status_name,
        ps.color AS status_color,
        p.fecha_vencimiento AS due_date,
        p.fecha_pago AS payment_date,
        p.metodo_pago AS payment_method,
        p.notas AS notes,
        p.fecha_creacion AS created_at
      FROM pagos p
      JOIN jugadores pl ON p.jugador_id = pl.id
      JOIN conceptos_pago pc ON p.concepto_id = pc.id
      JOIN estados_pago ps ON p.estado_id = ps.id
      WHERE 1=1
    `;
    const params = [];

    if (year)      { query += ' AND p.anio_periodo = ?';  params.push(parseInt(year)); }
    if (month)     { query += ' AND p.mes_periodo = ?'; params.push(parseInt(month)); }
    if (status)    { query += ' AND ps.nombre = ?';         params.push(status); }
    if (player_id) { query += ' AND p.jugador_id = ?';    params.push(parseInt(player_id)); }

    query += ' ORDER BY p.anio_periodo DESC, p.mes_periodo DESC, pl.apellido, pl.nombre';

    const [payments] = await db.query(query, params);
    res.json(payments);
  } catch (error) {
    console.error('Error obteniendo pagos:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// ──────────────────────────────────────────────
// POST /api/payments
// Admin: registra un pago (total o parcial) para un jugador/mes
// ──────────────────────────────────────────────
router.post('/', authenticate, authorize('super_admin', 'admin'), async (req, res) => {
  try {
    // Aceptar nombres en inglés (frontend) o español (compatibilidad)
    const { 
      player_id, jugador_id = player_id,
      period_year, anio_periodo = period_year,
      period_month, mes_periodo = period_month,
      paid_amount, monto_pagado = paid_amount,
      payment_method, metodo_pago = payment_method,
      notes, notas = notes
    } = req.body;

    // Validaciones
    if (!jugador_id || !anio_periodo || !mes_periodo || monto_pagado === undefined || monto_pagado === null) {
      return res.status(400).json({
        error: 'Faltan campos requeridos: player_id, period_year, period_month, paid_amount'
      });
    }
    const paidAmt = parseFloat(monto_pagado);
    if (isNaN(paidAmt) || paidAmt < 0) {
      return res.status(400).json({ error: 'El monto pagado debe ser un número mayor o igual a 0' });
    }

    // Verificar jugador
    const [players] = await db.query('SELECT id FROM jugadores WHERE id = ?', [jugador_id]);
    if (players.length === 0) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }

    // Obtener cuota mensual
    const [concepts] = await db.query(
      'SELECT id, monto_predeterminado FROM conceptos_pago WHERE nombre = "Cuota Mensual" LIMIT 1'
    );
    if (concepts.length === 0) {
      return res.status(500).json({ error: 'No se encontró el concepto Cuota Mensual en la base de datos' });
    }
    const conceptId  = concepts[0].id;
    const monthlyFee = parseFloat(concepts[0].monto_predeterminado) || 0;

    // Verificar si ya existe un registro para ese jugador/mes
    const [existing] = await db.query(
      'SELECT id FROM pagos WHERE jugador_id = ? AND anio_periodo = ? AND mes_periodo = ? AND concepto_id = ?',
      [jugador_id, anio_periodo, mes_periodo, conceptId]
    );
    if (existing.length > 0) {
      return res.status(409).json({
        error: 'Ya existe un registro para ese jugador en ese mes. Use el botón "Agregar Pago" sobre el registro existente.',
        payment_id: existing[0].id
      });
    }

    // Fecha de vencimiento: último día del mes del período
    const lastDayOfMonth = new Date(anio_periodo, mes_periodo, 0).getDate();
    const dueDate = `${anio_periodo}-${String(mes_periodo).padStart(2, '0')}-${String(lastDayOfMonth).padStart(2, '0')}`;

    // Determinar estado
    const today      = new Date();
    const dueDateObj = new Date(`${dueDate}T23:59:59`);
    let statusName;
    if (paidAmt >= monthlyFee && monthlyFee > 0) {
      statusName = 'pagado';
    } else if (paidAmt > 0) {
      statusName = today > dueDateObj ? 'vencido' : 'parcial';
    } else {
      statusName = today > dueDateObj ? 'vencido' : 'pendiente';
    }

    const [statuses] = await db.query('SELECT id FROM estados_pago WHERE nombre = ?', [statusName]);
    if (statuses.length === 0) {
      return res.status(500).json({ error: `Estado "${statusName}" no configurado en la base de datos` });
    }
    const statusId = statuses[0].id;
    const paidDate = paidAmt > 0 ? today.toISOString().slice(0, 10) : null;

    const [result] = await db.query(
      `INSERT INTO pagos
        (jugador_id, concepto_id, monto, monto_pagado, estado_id, fecha_vencimiento, fecha_pago,
         metodo_pago, notas, anio_periodo, mes_periodo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [jugador_id, conceptId, monthlyFee, paidAmt, statusId, dueDate, paidDate,
       metodo_pago || null, notas || null, anio_periodo, mes_periodo]
    );

    res.status(201).json({
      id:             result.insertId,
      message:        'Pago registrado correctamente',
      status:         statusName,
      amount:         monthlyFee,
      paid_amount:    paidAmt,
      pending_amount: Math.max(0, monthlyFee - paidAmt)
    });
  } catch (error) {
    console.error('Error registrando pago:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// ──────────────────────────────────────────────
// PUT /api/payments/:id
// Admin: agrega un cobro adicional (parcial) a un registro existente
// ──────────────────────────────────────────────
router.put('/:id', authenticate, authorize('super_admin', 'admin'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { 
      additional_amount, monto_adicional = additional_amount,
      payment_method, metodo_pago = payment_method,
      notes, notas = notes
    } = req.body;

    const addAmt = parseFloat(monto_adicional);
    if (isNaN(addAmt) || addAmt <= 0) {
      return res.status(400).json({ error: 'El monto adicional debe ser mayor a 0' });
    }

    // Obtener el registro actual
    const [payments] = await db.query(
      `SELECT p.*, ps.nombre AS status_name
       FROM pagos p
       JOIN estados_pago ps ON p.estado_id = ps.id
       WHERE p.id = ?`,
      [id]
    );
    if (payments.length === 0) {
      return res.status(404).json({ error: 'Registro de pago no encontrado' });
    }

    const payment      = payments[0];
    const newPaidAmt   = parseFloat(payment.monto_pagado) + addAmt;
    const totalAmt     = parseFloat(payment.monto);
    const dueDateObj   = new Date(`${payment.fecha_vencimiento}T23:59:59`);
    const today        = new Date();

    let statusName;
    if (newPaidAmt >= totalAmt) {
      statusName = 'pagado';
    } else if (newPaidAmt > 0) {
      statusName = today > dueDateObj ? 'vencido' : 'parcial';
    } else {
      statusName = today > dueDateObj ? 'vencido' : 'pendiente';
    }

    const [statuses]   = await db.query('SELECT id FROM estados_pago WHERE nombre = ?', [statusName]);
    const statusId     = statuses[0]?.id || payment.estado_id;
    const paidDate     = payment.fecha_pago || today.toISOString().slice(0, 10);

    const updateFields = ['monto_pagado = ?', 'estado_id = ?', 'fecha_pago = ?'];
    const updateValues = [newPaidAmt, statusId, paidDate];

    if (metodo_pago) { updateFields.push('metodo_pago = ?'); updateValues.push(metodo_pago); }
    if (notas)       { updateFields.push('notas = ?');       updateValues.push(notas); }

    updateValues.push(id);
    await db.query(`UPDATE pagos SET ${updateFields.join(', ')} WHERE id = ?`, updateValues);

    res.json({
      id,
      message:        'Pago actualizado correctamente',
      status:         statusName,
      amount:         totalAmt,
      paid_amount:    newPaidAmt,
      pending_amount: Math.max(0, totalAmt - newPaidAmt)
    });
  } catch (error) {
    console.error('Error actualizando pago:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

export default router;
