import express from 'express';
import db from '../config/database.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// ──────────────────────────────────────────────
// GET /api/users
// Super Admin: obtiene todos los usuarios
// ──────────────────────────────────────────────
router.get('/', authenticate, authorize('super_admin'), async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT 
        u.id,
        u.nombre_usuario AS username,
        u.email,
        u.hash_contrasena AS password,
        u.esta_activo AS is_active,
        u.ultimo_ingreso AS last_login,
        u.fecha_creacion AS created_at,
        r.id AS role_id,
        r.nombre AS role_name
      FROM usuarios u
      JOIN roles r ON u.rol_id = r.id
      ORDER BY u.fecha_creacion DESC
    `);
    
    res.json(users);
  } catch (error) {
    console.error('Error obteniendo usuarios:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// ──────────────────────────────────────────────
// GET /api/users/roles
// Super Admin: obtiene todos los roles disponibles
// ──────────────────────────────────────────────
router.get('/roles', authenticate, authorize('super_admin'), async (req, res) => {
  try {
    const [roles] = await db.query('SELECT id, nombre AS name FROM roles ORDER BY id');
    res.json(roles);
  } catch (error) {
    console.error('Error obteniendo roles:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// ──────────────────────────────────────────────
// PUT /api/users/:id
// Super Admin: actualiza un usuario
// ──────────────────────────────────────────────
router.put('/:id', authenticate, authorize('super_admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { email, password, is_active, role_id } = req.body;
    
    // Construir query dinámicamente
    const updates = [];
    const params = [];
    
    if (email !== undefined) {
      updates.push('email = ?');
      params.push(email || null);
    }
    
    if (password) {
      updates.push('hash_contrasena = ?');
      params.push(password);
    }
    
    if (is_active !== undefined) {
      updates.push('esta_activo = ?');
      params.push(is_active);
    }
    
    if (role_id !== undefined) {
      updates.push('rol_id = ?');
      params.push(role_id);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }
    
    params.push(id);
    
    await db.query(
      `UPDATE usuarios SET ${updates.join(', ')} WHERE id = ?`,
      params
    );
    
    // Obtener el usuario actualizado
    const [users] = await db.query(`
      SELECT 
        u.id,
        u.nombre_usuario AS username,
        u.email,
        u.hash_contrasena AS password,
        u.esta_activo AS is_active,
        r.id AS role_id,
        r.nombre AS role_name
      FROM usuarios u
      JOIN roles r ON u.rol_id = r.id
      WHERE u.id = ?
    `, [id]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(users[0]);
  } catch (error) {
    console.error('Error actualizando usuario:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

export default router;
