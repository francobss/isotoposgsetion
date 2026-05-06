import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  listExpenses,
  listCategories,
  getExpenseStats,
  createExpense,
  updateExpense,
  deleteExpense
} from '../controllers/expenses.controller.js';

const router = express.Router();

// Todas las rutas requieren autenticación y rol de admin
router.use(authenticate);
router.use(authorize('admin', 'super_admin'));

// GET /api/expenses - Listar egresos
router.get('/', listExpenses);

// GET /api/expenses/categories - Listar categorías
router.get('/categories', listCategories);

// GET /api/expenses/stats - Estadísticas de egresos
router.get('/stats', getExpenseStats);

// POST /api/expenses - Crear egreso
router.post('/', createExpense);

// PUT /api/expenses/:id - Actualizar egreso
router.put('/:id', updateExpense);

// DELETE /api/expenses/:id - Eliminar egreso
router.delete('/:id', deleteExpense);

export default router;
