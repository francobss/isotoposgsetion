import express from 'express';
import { validateRequest } from '../middleware/validateRequest.js';
import { authenticate } from '../middleware/auth.js';
import * as authController from '../controllers/auth.controller.js';
import { loginValidator, changePasswordValidator, updateProfileValidator } from '../validators/auth.validator.js';

const router = express.Router();

// Login con username y password (NO email)
router.post('/login', loginValidator, validateRequest, authController.login);

// Logout
router.post('/logout', authenticate, authController.logout);

// Obtener información del usuario autenticado
router.get('/me', authenticate, authController.getMe);

// Cambiar contraseña
router.put('/change-password', authenticate, changePasswordValidator, validateRequest, authController.changePassword);

// Actualizar perfil (username)
router.put('/update-profile', authenticate, updateProfileValidator, validateRequest, authController.updateProfile);

export default router;
