import express from 'express';
import authRoutes from './auth.routes.js';
import playersRoutes from './players.routes.js';
import paymentsRoutes from './payments.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import eventsRoutes from './events.routes.js';
import usersRoutes from './users.routes.js';
import expensesRoutes from './expenses.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/players', playersRoutes);
router.use('/payments', paymentsRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/events', eventsRoutes);
router.use('/users', usersRoutes);
router.use('/expenses', expensesRoutes);

export default router;
