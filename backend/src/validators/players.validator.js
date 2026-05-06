import { body } from 'express-validator';

/**
 * Validador para crear un nuevo jugador
 * Sistema actualizado: SIN email, emergency_contact, medical_notes
 * Campos obligatorios: first_name, last_name, dni
 */
export const createPlayerValidator = [
  body('first_name')
    .trim()
    .notEmpty().withMessage('El nombre es requerido')
    .isLength({ min: 2 }).withMessage('El nombre debe tener al menos 2 caracteres'),
  
  body('last_name')
    .trim()
    .notEmpty().withMessage('El apellido es requerido')
    .isLength({ min: 2 }).withMessage('El apellido debe tener al menos 2 caracteres'),
  
  body('dni')
    .trim()
    .notEmpty().withMessage('El DNI es requerido')
    .isLength({ min: 4 }).withMessage('El DNI debe tener al menos 4 dígitos'),
  
  body('phone')
    .optional()
    .trim(),
  
  body('birth_date')
    .optional()
    .isISO8601().withMessage('Fecha de nacimiento inválida (formato: YYYY-MM-DD)')
    .toDate(),
  
  body('position')
    .optional()
    .trim(),
  
  body('jersey_number')
    .optional()
    .isInt({ min: 1, max: 99 }).withMessage('Número de camiseta debe ser entre 1 y 99')
];

/**
 * Validador para crear múltiples jugadores
 * Sistema actualizado: SIN email, solo dni obligatorio
 */
export const createBulkPlayersValidator = [
  body('players')
    .isArray({ min: 1 }).withMessage('Debe proporcionar al menos un jugador')
    .custom((players) => {
      if (players.length > 50) {
        throw new Error('No se pueden crear más de 50 jugadores a la vez');
      }
      return true;
    }),
  
  body('players.*.first_name')
    .trim()
    .notEmpty().withMessage('El nombre es requerido'),
  
  body('players.*.last_name')
    .trim()
    .notEmpty().withMessage('El apellido es requerido'),
  
  body('players.*.dni')
    .trim()
    .notEmpty().withMessage('El DNI es requerido')
    .isLength({ min: 4 }).withMessage('El DNI debe tener al menos 4 dígitos')
];
