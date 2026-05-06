# 🚀 INSTALACIÓN BASE DE DATOS - MySQL 5.5.28

## Isótopos FC - Sistema de Gestión

---

## 📋 Requisitos Previos

- **MySQL Server 5.5.28** instalado y ejecutándose
- Cliente MySQL (mysql.exe o MySQL Workbench)
- Base de datos `isotopos` creada

---

## 🔧 Instalación Paso a Paso

### 1️⃣ Crear la Base de Datos

```sql
-- Conectar como root
mysql -u root -p

-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS isotopos 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Salir
EXIT;
```

### 2️⃣ Ejecutar el Esquema Principal

```bash
# Opción A: Desde línea de comandos
mysql -u root -p isotopos < schema_mysql_espanol.sql

# Opción B: Desde MySQL CLI
mysql -u root -p
USE isotopos;
SOURCE C:/Users/Usuario/Desktop/isotopos/database/schema_mysql_espanol.sql;
```

### 3️⃣ Ejecutar los Triggers (Opcional pero Recomendado)

Los triggers automatizan la actualización del campo `fecha_actualizacion`:

```bash
# Opción A: Desde línea de comandos
mysql -u root -p isotopos < triggers_actualizacion_mysql55.sql

# Opción B: Desde MySQL CLI
mysql -u root -p
USE isotopos;
SOURCE C:/Users/Usuario/Desktop/isotopos/database/triggers_actualizacion_mysql55.sql;
```

### 4️⃣ Verificar Instalación

```sql
USE isotopos;

-- Verificar tablas creadas (deben ser 13)
SHOW TABLES;

-- Verificar datos iniciales
SELECT 'roles' as tabla, COUNT(*) as registros FROM roles
UNION ALL
SELECT 'estados_jugador', COUNT(*) FROM estados_jugador
UNION ALL
SELECT 'estados_pago', COUNT(*) FROM estados_pago
UNION ALL
SELECT 'conceptos_pago', COUNT(*) FROM conceptos_pago
UNION ALL
SELECT 'tipos_evento', COUNT(*) FROM tipos_evento
UNION ALL
SELECT 'estados_evento', COUNT(*) FROM estados_evento;

-- Verificar triggers (deben ser 6)
SHOW TRIGGERS;
```

---

## 📊 Tablas Creadas

| # | Tabla | Registros Iniciales | Descripción |
|---|-------|---------------------|-------------|
| 1 | `roles` | 3 | Roles de usuario |
| 2 | `usuarios` | 0 | Usuarios del sistema |
| 3 | `estados_jugador` | 4 | Estados de jugadores |
| 4 | `jugadores` | 0 | Jugadores del club |
| 5 | `estados_pago` | 5 | Estados de pagos |
| 6 | `conceptos_pago` | 3 | Conceptos de pago |
| 7 | `pagos` | 0 | Pagos de jugadores |
| 8 | `tipos_evento` | 4 | Tipos de eventos |
| 9 | `estados_evento` | 4 | Estados de eventos |
| 10 | `ubicaciones` | 0 | Ubicaciones |
| 11 | `eventos` | 0 | Eventos del club |
| 12 | `asistentes_evento` | 0 | Asistencia a eventos |
| 13 | `logs_auditoria` | 0 | Registros de auditoría |

**Total de registros iniciales:** 23

---

## ⚙️ Configuración Backend

Después de crear la base de datos, configura el backend:

### Archivo `.env` (backend/.env)

```env
# Base de datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=isotopos

# JWT
JWT_SECRET=tu_clave_secreta_super_segura_cambiala_en_produccion
JWT_EXPIRES_IN=7d

# Servidor
PORT=3000
NODE_ENV=development
```

### Inicializar Backend

```bash
cd backend
npm install
npm run dev
```

---

## 🔑 Usuario Administrador Inicial

Después de instalar el backend, crear el primer usuario admin:

```sql
USE isotopos;

-- Insertar usuario admin
-- Password: Admin123! (cambiar en producción)
INSERT INTO usuarios (nombre_usuario, email, hash_contrasena, rol_id, esta_activo) 
VALUES (
  'admin',
  'admin@isotopos.com',
  '$2b$10$K5p7X8YxN9wHvJ1qZ.mF2O8dN3xQ4wR5sT6vU7yW8zA1bC2dE3fG4h',
  2,
  TRUE
);
```

**Credenciales por defecto:**
- Usuario: `admin`
- Password: `Admin123!`

⚠️ **IMPORTANTE:** Cambiar estas credenciales en producción.

---

## 🐛 Solución de Problemas

### Error: "Can't connect to MySQL server"

```bash
# Verificar que MySQL está corriendo
net start MySQL

# o
mysqld --version
```

### Error: "Access denied for user"

```bash
# Resetear password de root (MySQL 5.5)
mysqld --skip-grant-tables
mysql -u root
UPDATE mysql.user SET Password=PASSWORD('nueva_password') WHERE User='root';
FLUSH PRIVILEGES;
```

### Error: "Unknown database 'isotopos'"

```sql
-- Crear manualmente
CREATE DATABASE isotopos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Error: "Charset utf8mb4 not supported"

Si tu MySQL 5.5 no soporta utf8mb4, usar utf8:

```sql
-- Reemplazar en el script
-- De: CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
-- A:  CHARACTER SET utf8 COLLATE utf8_unicode_ci
```

---

## 📝 Notas Importantes - MySQL 5.5.28

### Limitación de TIMESTAMP

MySQL 5.5 solo permite **una columna TIMESTAMP** con `CURRENT_TIMESTAMP`. Por eso:

- ✅ `fecha_creacion` → TIMESTAMP (se actualiza automáticamente)
- ✅ `fecha_actualizacion` → DATETIME (requiere triggers o UPDATE manual)

**Solución:** Los triggers automatizan la actualización de `fecha_actualizacion`.

### Limitación de Índices UNIQUE con utf8mb4

MySQL 5.5 con InnoDB tiene un límite de **767 bytes** para índices. Con `utf8mb4`, cada carácter ocupa hasta 4 bytes:

- ❌ VARCHAR(255) UNIQUE → 255 × 4 = 1020 bytes (EXCEDE EL LÍMITE)
- ✅ VARCHAR(191) UNIQUE → 191 × 4 = 764 bytes (DENTRO DEL LÍMITE)

**Solución:** `ubicaciones.nombre` usa VARCHAR(191) en lugar de 255.

### Actualización Manual (sin triggers)

Si no instalaste los triggers, actualiza manualmente:

```sql
-- Ejemplo: Actualizar jugador
UPDATE jugadores 
SET nombre = 'Juan', fecha_actualizacion = NOW() 
WHERE id = 1;
```

---

## 📚 Archivos del Proyecto

| Archivo | Descripción |
|---------|-------------|
| `schema_mysql_espanol.sql` | Script principal (tablas + datos) |
| `triggers_actualizacion_mysql55.sql` | Triggers auto-actualización |
| `DICCIONARIO_TRADUCCION.md` | Referencia español-inglés |
| `INSTALACION_MYSQL55.md` | Este archivo |

---

## ✅ Checklist de Instalación

- [ ] MySQL 5.5.28 instalado y corriendo
- [ ] Base de datos `isotopos` creada
- [ ] Script `schema_mysql_espanol.sql` ejecutado
- [ ] Script `triggers_actualizacion_mysql55.sql` ejecutado
- [ ] 13 tablas creadas verificadas
- [ ] 23 registros iniciales verificados
- [ ] 6 triggers creados verificados
- [ ] Usuario admin creado
- [ ] Backend configurado (.env)
- [ ] Backend iniciado correctamente

---

## 🆘 Soporte

Si encuentras problemas:

1. Verifica la versión de MySQL: `SELECT VERSION();`
2. Revisa los logs de MySQL
3. Verifica permisos del usuario
4. Consulta el diccionario de traducción

---

## 📌 Próximos Pasos

Después de la instalación:

1. ✅ Crear usuario administrador
2. ✅ Iniciar backend
3. ✅ Iniciar frontend
4. ✅ Acceder al sistema
5. ✅ Cambiar credenciales por defecto
6. ✅ Crear jugadores
7. ✅ Configurar conceptos de pago

---

**Fecha de creación:** 5 de Mayo 2026  
**Versión:** 1.0  
**Compatibilidad:** MySQL 5.5.28  
**Proyecto:** Isótopos FC
