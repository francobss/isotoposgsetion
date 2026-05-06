import db from '../config/database.js';
import bcrypt from 'bcrypt';
import { generateToken } from '../config/jwt.js';
import { logAction } from '../services/audit.service.js';

/**
 * POST /api/auth/login
 * Login con username y password
 * - Username = primera letra del nombre + apellido (ej: jperez)
 * - Password = últimos 4 dígitos del DNI (ej: 5678)
 */
export const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Buscar usuario por username
    const [users] = await db.query(
      `SELECT 
        u.id,
        u.nombre_usuario as username,
        u.email,
        u.hash_contrasena as password_hash,
        u.esta_activo as is_active,
        r.nombre as role
      FROM usuarios u
      JOIN roles r ON u.rol_id = r.id
      WHERE u.nombre_usuario = ?`,
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({ 
        error: 'Usuario o contraseña incorrectos' 
      });
    }

    const user = users[0];

    // Verificar que el usuario esté activo
    if (!user.is_active) {
      return res.status(403).json({ 
        error: 'Usuario inactivo. Contacte al administrador.' 
      });
    }

    // Verificar contraseña (texto plano)
    if (password !== user.password_hash) {
      return res.status(401).json({ 
        error: 'Usuario o contraseña incorrectos' 
      });
    }

    // Actualizar ultimo_ingreso
    await db.query(
      'UPDATE usuarios SET ultimo_ingreso = NOW() WHERE id = ?',
      [user.id]
    );

    // Obtener información adicional del jugador (si aplica)
    let playerInfo = null;
    if (user.role === 'jugador') {
      const [players] = await db.query(
        `SELECT 
          id as player_id,
          nombre as first_name,
          apellido as last_name,
          dni,
          telefono as phone,
          posicion as position,
          numero_camiseta as jersey_number,
          foto_perfil as profile_photo
        FROM jugadores
        WHERE usuario_id = ?`,
        [user.id]
      );

      if (players.length > 0) {
        playerInfo = players[0];
      }
    }

    // Generar token JWT
    const token = generateToken({
      userId: user.id,
      username: user.username,
      role: user.role
    });

    // Log de auditoría
    await logAction({
      userId: user.id,
      action: 'login',
      entityType: 'user',
      entityId: user.id,
      description: `Login exitoso - Usuario: ${username}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    // Respuesta exitosa
    res.json({
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        ...(playerInfo && { player: playerInfo })
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    next(error);
  }
};

/**
 * PUT /api/auth/change-password
 * Cambia la contraseña del usuario autenticado
 */
export const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    const [users] = await db.query(
      'SELECT hash_contrasena as password_hash FROM usuarios WHERE id = ?',
      [userId]
    );
    if (users.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Verificar contraseña actual (texto plano)
    if (currentPassword !== users[0].password_hash) {
      return res.status(400).json({ error: 'La contraseña actual es incorrecta' });
    }

    // Guardar nueva contraseña en texto plano
    await db.query('UPDATE usuarios SET hash_contrasena = ? WHERE id = ?', [newPassword, userId]);

    await logAction({
      userId,
      action: 'change_password',
      entityType: 'user',
      entityId: userId,
      description: 'Usuario cambió su contraseña',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error al cambiar contraseña:', error);
    next(error);
  }
};

/**
 * POST /api/auth/logout
 * Logout (cliente debe eliminar el token)
 */
export const logout = async (req, res, next) => {
  try {
    // Log de auditoría
    await logAction({
      userId: req.user.id,
      action: 'logout',
      entityType: 'user',
      entityId: req.user.id,
      description: 'Usuario cerró sesión',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({
      message: 'Logout exitoso'
    });

  } catch (error) {
    console.error('Error en logout:', error);
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Obtiene información del usuario autenticado
 */
export const getMe = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [users] = await db.query(
      `SELECT 
        u.id,
        u.nombre_usuario as username,
        u.email,
        u.esta_activo as is_active,
        u.ultimo_ingreso as last_login,
        r.nombre as role
      FROM usuarios u
      JOIN roles r ON u.rol_id = r.id
      WHERE u.id = ?`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const user = users[0];

    // Si es jugador, obtener información adicional
    if (user.role === 'jugador') {
      const [players] = await db.query(
        `SELECT 
          id as player_id,
          nombre as first_name,
          apellido as last_name,
          dni,
          telefono as phone,
          posicion as position,
          numero_camiseta as jersey_number,
          foto_perfil as profile_photo,
          fecha_nacimiento as birth_date
        FROM jugadores
        WHERE usuario_id = ?`,
        [userId]
      );

      if (players.length > 0) {
        user.player = players[0];
      }
    }

    res.json(user);

  } catch (error) {
    console.error('Error obteniendo usuario:', error);
    next(error);
  }
};

/**
 * PUT /api/auth/update-profile
 * Actualiza el username del usuario autenticado
 */
export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { username } = req.body;

    // Verificar si el username ya existe en otro usuario
    const [existing] = await db.query(
      'SELECT id FROM usuarios WHERE nombre_usuario = ? AND id != ?',
      [username, userId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'El nombre de usuario ya está en uso' });
    }

    // Actualizar username
    await db.query(
      'UPDATE usuarios SET nombre_usuario = ? WHERE id = ?',
      [username, userId]
    );

    await logAction({
      userId,
      action: 'update_profile',
      entityType: 'user',
      entityId: userId,
      description: `Usuario actualizó su nombre de usuario a: ${username}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({ 
      message: 'Perfil actualizado correctamente',
      username 
    });

  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    next(error);
  }
};

