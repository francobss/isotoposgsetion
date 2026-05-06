import db from '../config/database.js';

/**
 * GET /api/expenses
 * Lista todos los egresos con filtros opcionales
 */
export const listExpenses = async (req, res, next) => {
  try {
    const { category, startDate, endDate } = req.query;
    
    let query = `
      SELECT 
        e.id,
        e.descripcion as description,
        e.monto as amount,
        e.fecha_egreso as expense_date,
        e.metodo_pago as payment_method,
        e.comprobante as receipt,
        e.notas as notes,
        c.nombre as category_name,
        c.color as category_color,
        u.nombre_usuario as registered_by,
        e.fecha_creacion as created_at
      FROM egresos e
      JOIN categorias_egreso c ON e.categoria_id = c.id
      JOIN usuarios u ON e.registrado_por = u.id
      WHERE 1=1
    `;

    const params = [];
    
    if (category) {
      query += ' AND c.nombre = ?';
      params.push(category);
    }

    if (startDate) {
      query += ' AND e.fecha_egreso >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND e.fecha_egreso <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY e.fecha_egreso DESC, e.fecha_creacion DESC';

    const [expenses] = await db.query(query, params);

    res.json(expenses);
  } catch (error) {
    console.error('Error listando egresos:', error);
    next(error);
  }
};

/**
 * GET /api/expenses/categories
 * Lista todas las categorías de egresos
 */
export const listCategories = async (req, res, next) => {
  try {
    const [categories] = await db.query(
      `SELECT 
        id,
        nombre as name,
        descripcion as description,
        color
      FROM categorias_egreso
      ORDER BY nombre`
    );

    res.json(categories);
  } catch (error) {
    console.error('Error listando categorías:', error);
    next(error);
  }
};

/**
 * GET /api/expenses/stats
 * Estadísticas de egresos (para dashboard)
 */
export const getExpenseStats = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const currentYear = year || new Date().getFullYear();
    const currentMonth = month || (new Date().getMonth() + 1);

    // Total por categoría en el mes
    const [byCategory] = await db.query(
      `SELECT 
        c.nombre as category,
        c.color,
        SUM(e.monto) as total
      FROM egresos e
      JOIN categorias_egreso c ON e.categoria_id = c.id
      WHERE YEAR(e.fecha_egreso) = ? AND MONTH(e.fecha_egreso) = ?
      GROUP BY c.id, c.nombre, c.color
      ORDER BY total DESC`,
      [currentYear, currentMonth]
    );

    // Total general del mes
    const [totalResult] = await db.query(
      `SELECT SUM(monto) as total
      FROM egresos
      WHERE YEAR(fecha_egreso) = ? AND MONTH(fecha_egreso) = ?`,
      [currentYear, currentMonth]
    );

    const total = totalResult[0]?.total || 0;

    res.json({
      byCategory,
      total,
      month: currentMonth,
      year: currentYear
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas de egresos:', error);
    next(error);
  }
};

/**
 * POST /api/expenses
 * Crea un nuevo egreso
 */
export const createExpense = async (req, res, next) => {
  try {
    const {
      category_id,
      description,
      amount,
      expense_date,
      payment_method,
      notes,
      event_id
    } = req.body;

    const userId = req.user.id;

    // Validaciones básicas
    if (!category_id || !description || !amount || !expense_date) {
      return res.status(400).json({
        error: 'Campos requeridos: category_id, description, amount, expense_date'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'El monto debe ser mayor a 0' });
    }

    const [result] = await db.query(
      `INSERT INTO egresos 
        (categoria_id, descripcion, monto, fecha_egreso, metodo_pago, notas, evento_id, registrado_por)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [category_id, description, amount, expense_date, payment_method || null, notes || null, event_id || null, userId]
    );

    // Obtener el egreso creado
    const [newExpense] = await db.query(
      `SELECT 
        e.id,
        e.descripcion as description,
        e.monto as amount,
        e.fecha_egreso as expense_date,
        e.metodo_pago as payment_method,
        e.notas as notes,
        c.nombre as category_name,
        c.color as category_color,
        u.nombre_usuario as registered_by
      FROM egresos e
      JOIN categorias_egreso c ON e.categoria_id = c.id
      JOIN usuarios u ON e.registrado_por = u.id
      WHERE e.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      message: 'Egreso registrado exitosamente',
      expense: newExpense[0]
    });
  } catch (error) {
    console.error('Error creando egreso:', error);
    next(error);
  }
};

/**
 * PUT /api/expenses/:id
 * Actualiza un egreso
 */
export const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      category_id,
      description,
      amount,
      expense_date,
      payment_method,
      notes
    } = req.body;

    // Verificar que existe
    const [existing] = await db.query('SELECT id FROM egresos WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Egreso no encontrado' });
    }

    const updates = [];
    const values = [];

    if (category_id) {
      updates.push('categoria_id = ?');
      values.push(category_id);
    }
    if (description) {
      updates.push('descripcion = ?');
      values.push(description);
    }
    if (amount !== undefined) {
      if (amount <= 0) {
        return res.status(400).json({ error: 'El monto debe ser mayor a 0' });
      }
      updates.push('monto = ?');
      values.push(amount);
    }
    if (expense_date) {
      updates.push('fecha_egreso = ?');
      values.push(expense_date);
    }
    if (payment_method !== undefined) {
      updates.push('metodo_pago = ?');
      values.push(payment_method);
    }
    if (notes !== undefined) {
      updates.push('notas = ?');
      values.push(notes);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    values.push(id);
    await db.query(
      `UPDATE egresos SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    // Obtener el egreso actualizado
    const [updated] = await db.query(
      `SELECT 
        e.id,
        e.descripcion as description,
        e.monto as amount,
        e.fecha_egreso as expense_date,
        e.metodo_pago as payment_method,
        e.notas as notes,
        c.nombre as category_name,
        c.color as category_color
      FROM egresos e
      JOIN categorias_egreso c ON e.categoria_id = c.id
      WHERE e.id = ?`,
      [id]
    );

    res.json({
      message: 'Egreso actualizado exitosamente',
      expense: updated[0]
    });
  } catch (error) {
    console.error('Error actualizando egreso:', error);
    next(error);
  }
};

/**
 * DELETE /api/expenses/:id
 * Elimina un egreso
 */
export const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query('SELECT id FROM egresos WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Egreso no encontrado' });
    }

    await db.query('DELETE FROM egresos WHERE id = ?', [id]);

    res.json({ message: 'Egreso eliminado exitosamente' });
  } catch (error) {
    console.error('Error eliminando egreso:', error);
    next(error);
  }
};
