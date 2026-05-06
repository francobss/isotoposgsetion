import db from '../config/database.js';

export const logAction = async ({ 
  userId, 
  action, 
  entityType, 
  entityId = null, 
  description = '', 
  oldValues = null, 
  newValues = null,
  ipAddress = null,
  userAgent = null
}) => {
  try {
    await db.query(
      `INSERT INTO logs_auditoria 
       (usuario_id, accion, tipo_entidad, entidad_id, descripcion, valores_antiguos, valores_nuevos, direccion_ip, user_agent) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        action,
        entityType,
        entityId,
        description,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        ipAddress,
        userAgent
      ]
    );
  } catch (error) {
    console.error('Error guardando log de auditoría:', error);
  }
};
