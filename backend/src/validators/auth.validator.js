import { body } from 'express-validator';

/**
 * Validador para login
 * Login con username y password (NO email)
 */
export const loginValidator = [
  body('username')
    .trim()
    .notEmpty().withMessage('El usuario es requerido')
    .isLength({ min: 2 }).withMessage('Usuario inválido'),
  
  body('password')
    .notEmpty().withMessage('La contraseña es requerida')
];

/**
 * Validador para cambio de contraseña
 */
export const changePasswordValidator = [
  body('currentPassword')
    .notEmpty().withMessage('La contraseña actual es requerida'),
  
  body('newPassword')
    .notEmpty().withMessage('La nueva contraseña es requerida')
    .isLength({ min: 4 }).withMessage('La contraseña debe tener al menos 4 caracteres')
];

/**
 * Validador para actualizar perfil
 */
export const updateProfileValidator = [
  body('username')
    .trim()
    .notEmpty().withMessage('El nombre de usuario es requerido')
    .isLength({ min: 2 }).withMessage('El nombre de usuario debe tener al menos 2 caracteres')
    .matches(/^[a-zA-Z0-9._-]+$/).withMessage('El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos')
];
