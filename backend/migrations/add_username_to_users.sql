-- ==========================================
-- MIGRACIÓN: Agregar username a users
-- Fecha: 2026-04-29
-- Objetivo: Cambiar sistema de login de email a username
-- ==========================================

USE isotopos;

-- 1. Agregar columna username (permitir NULL temporalmente para migración)
ALTER TABLE users 
  ADD COLUMN username VARCHAR(100) NULL AFTER email;

-- 2. Generar usernames automáticos para jugadores existentes
-- Formato: primera letra del nombre + apellido completo en minúsculas
UPDATE users u
JOIN players p ON u.id = p.user_id
SET u.username = LOWER(CONCAT(
  SUBSTRING(p.first_name, 1, 1),
  REPLACE(p.last_name, ' ', '')
))
WHERE u.username IS NULL;

-- 3. Para admins sin jugador asociado, usar parte del email como username
UPDATE users 
SET username = LOWER(SUBSTRING_INDEX(email, '@', 1))
WHERE username IS NULL AND email IS NOT NULL;

-- 4. Verificar que no haya usuarios sin username
-- Si hay alguno, asignarle un username temporal
UPDATE users 
SET username = CONCAT('user', id)
WHERE username IS NULL;

-- 5. Hacer username UNIQUE y NOT NULL
ALTER TABLE users 
  ADD UNIQUE KEY unique_username (username);

ALTER TABLE users 
  MODIFY COLUMN username VARCHAR(100) NOT NULL;

-- 6. Agregar índice para mejorar performance en búsquedas de login
ALTER TABLE users 
  ADD INDEX idx_username (username);

-- 7. Hacer email opcional (solo obligatorio para admins, no para jugadores)
ALTER TABLE users 
  MODIFY COLUMN email VARCHAR(255) NULL;

-- 8. Actualizar contraseñas de jugadores existentes a últimos 4 dígitos del DNI
-- NOTA: Esta operación requiere acceso al DNI de cada jugador
-- Se debe ejecutar manualmente para cada jugador o mediante un script separado
-- Ejemplo manual:
-- UPDATE users u 
-- JOIN players p ON u.id = p.user_id 
-- SET u.password_hash = '$2b$10$...' -- hash de los últimos 4 dígitos del DNI
-- WHERE p.dni = '12345678';

-- ==========================================
-- VERIFICACIÓN
-- ==========================================

-- Verificar que todos los usuarios tienen username
SELECT 
  'Usuarios sin username' as check_type,
  COUNT(*) as count
FROM users 
WHERE username IS NULL OR username = '';

-- Verificar usernames duplicados (debería retornar 0)
SELECT 
  'Usernames duplicados' as check_type,
  COUNT(*) as count
FROM (
  SELECT username, COUNT(*) as cnt
  FROM users
  GROUP BY username
  HAVING cnt > 1
) as duplicates;

-- Listar todos los usuarios con sus nuevos usernames
SELECT 
  u.id,
  u.username,
  u.email,
  r.name as role,
  u.is_active
FROM users u
JOIN roles r ON u.role_id = r.id
ORDER BY r.name, u.username;

-- ==========================================
-- ROLLBACK (solo en caso de emergencia)
-- ==========================================

-- Para deshacer los cambios (NO EJECUTAR en producción sin backup):
-- ALTER TABLE users DROP INDEX idx_username;
-- ALTER TABLE users DROP INDEX unique_username;
-- ALTER TABLE users DROP COLUMN username;
-- ALTER TABLE users MODIFY COLUMN email VARCHAR(255) NOT NULL UNIQUE;
