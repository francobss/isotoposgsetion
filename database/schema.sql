USE isotopos;

-- Deshabilitar modo seguro temporalmente
SET SQL_SAFE_UPDATES = 0;

-- Actualizar usuarios
UPDATE users u
LEFT JOIN players p ON u.id = p.user_id
SET u.username = CASE
  WHEN p.id IS NOT NULL THEN LOWER(CONCAT(SUBSTRING(p.first_name, 1, 1), REPLACE(p.last_name, ' ', '')))
  WHEN u.email IS NOT NULL THEN LOWER(SUBSTRING_INDEX(u.email, '@', 1))
  ELSE CONCAT('user', u.id)
END
WHERE u.username IS NULL OR u.username = '';

-- Hacer email opcional
ALTER TABLE users 
  MODIFY COLUMN email VARCHAR(255) NULL;

-- Reactivar modo seguro
SET SQL_SAFE_UPDATES = 1;

-- Ver resultado
SELECT id, username, email, is_active FROM users;