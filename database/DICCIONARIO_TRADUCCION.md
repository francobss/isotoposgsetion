# 📋 DICCIONARIO DE TRADUCCIÓN - TABLAS Y COLUMNAS

## Isótopos FC - Base de Datos MySQL 5.5.28

---

## 📊 TABLAS (Inglés → Español)

| Original (Inglés) | Traducción (Español) | Descripción |
|-------------------|----------------------|-------------|
| `users` | `usuarios` | Usuarios del sistema |
| `roles` | `roles` | Roles de usuario (sin cambio) |
| `players` | `jugadores` | Jugadores del club |
| `player_statuses` | `estados_jugador` | Estados de jugadores |
| `payments` | `pagos` | Pagos de jugadores |
| `payment_statuses` | `estados_pago` | Estados de pagos |
| `payment_concepts` | `conceptos_pago` | Conceptos de pago |
| `events` | `eventos` | Eventos del club |
| `event_types` | `tipos_evento` | Tipos de eventos |
| `event_statuses` | `estados_evento` | Estados de eventos |
| `event_attendees` | `asistentes_evento` | Asistencia a eventos |
| `locations` | `ubicaciones` | Ubicaciones |
| `audit_logs` | `logs_auditoria` | Registros de auditoría |

---

## 🔤 COLUMNAS COMUNES (Inglés → Español)

| Original | Español | Uso |
|----------|---------|-----|
| `id` | `id` | Clave primaria (sin cambio) |
| `name` | `nombre` | Nombre general |
| `first_name` | `nombre` | Nombre de persona |
| `last_name` | `apellido` | Apellido |
| `username` | `nombre_usuario` | Usuario login |
| `email` | `email` | Email (sin cambio) |
| `password_hash` | `hash_contrasena` | Hash contraseña |
| `is_active` | `esta_activo` | Estado activo |
| `created_at` | `fecha_creacion` | Fecha creación |
| `updated_at` | `fecha_actualizacion` | Fecha actualización |
| `created_by` | `creado_por` | Creado por usuario |

---

## 👤 TABLA: usuarios (users)

| Original | Español | Tipo | Descripción |
|----------|---------|------|-------------|
| `id` | `id` | INT | Clave primaria |
| `username` | `nombre_usuario` | VARCHAR(100) | Usuario login |
| `email` | `email` | VARCHAR(255) | Email opcional |
| `password_hash` | `hash_contrasena` | VARCHAR(255) | Contraseña hasheada |
| `role_id` | `rol_id` | INT | FK a roles |
| `is_active` | `esta_activo` | BOOLEAN | Usuario activo |
| `last_login` | `ultimo_ingreso` | TIMESTAMP | Último login |
| `created_at` | `fecha_creacion` | TIMESTAMP | Fecha creación |
| `updated_at` | `fecha_actualizacion` | TIMESTAMP | Fecha actualización |

---

## ⚽ TABLA: jugadores (players)

| Original | Español | Tipo | Descripción |
|----------|---------|------|-------------|
| `id` | `id` | INT | Clave primaria |
| `user_id` | `usuario_id` | INT | FK a usuarios |
| `first_name` | `nombre` | VARCHAR(100) | Nombre |
| `last_name` | `apellido` | VARCHAR(100) | Apellido |
| `dni` | `dni` | VARCHAR(20) | DNI único |
| `phone` | `telefono` | VARCHAR(20) | Teléfono |
| `birth_date` | `fecha_nacimiento` | DATE | Fecha nacimiento |
| `position` | `posicion` | VARCHAR(50) | Posición campo |
| `jersey_number` | `numero_camiseta` | INT | Número camiseta |
| `profile_photo` | `foto_perfil` | VARCHAR(255) | URL foto |
| `status_id` | `estado_id` | INT | FK a estados_jugador |
| `created_at` | `fecha_creacion` | TIMESTAMP | Fecha creación |
| `updated_at` | `fecha_actualizacion` | TIMESTAMP | Fecha actualización |

---

## 💰 TABLA: pagos (payments)

| Original | Español | Tipo | Descripción |
|----------|---------|------|-------------|
| `id` | `id` | INT | Clave primaria |
| `player_id` | `jugador_id` | INT | FK a jugadores |
| `concept_id` | `concepto_id` | INT | FK a conceptos_pago |
| `status_id` | `estado_id` | INT | FK a estados_pago |
| `amount` | `monto` | DECIMAL(10,2) | Monto total |
| `paid_amount` | `monto_pagado` | DECIMAL(10,2) | Monto pagado |
| `due_date` | `fecha_vencimiento` | DATE | Fecha vencimiento |
| `paid_date` | `fecha_pago` | DATE | Fecha pago |
| `period_year` | `anio_periodo` | SMALLINT | Año período |
| `period_month` | `mes_periodo` | TINYINT | Mes período |
| `payment_method` | `metodo_pago` | VARCHAR(50) | Método pago |
| `notes` | `notas` | TEXT | Notas |
| `created_at` | `fecha_creacion` | TIMESTAMP | Fecha creación |
| `updated_at` | `fecha_actualizacion` | TIMESTAMP | Fecha actualización |

---

## 📅 TABLA: eventos (events)

| Original | Español | Tipo | Descripción |
|----------|---------|------|-------------|
| `id` | `id` | INT | Clave primaria |
| `type_id` | `tipo_id` | INT | FK a tipos_evento |
| `status_id` | `estado_id` | INT | FK a estados_evento |
| `title` | `titulo` | VARCHAR(255) | Título |
| `event_date` | `fecha_evento` | DATETIME | Fecha evento |
| `location_id` | `ubicacion_id` | INT | FK a ubicaciones |
| `opponent` | `rival` | VARCHAR(255) | Equipo rival |
| `notes` | `notas` | TEXT | Notas |
| `created_by` | `creado_por` | INT | FK a usuarios |
| `created_at` | `fecha_creacion` | TIMESTAMP | Fecha creación |
| `updated_at` | `fecha_actualizacion` | TIMESTAMP | Fecha actualización |

---

## ✅ TABLA: asistentes_evento (event_attendees)

| Original | Español | Tipo | Descripción |
|----------|---------|------|-------------|
| `id` | `id` | INT | Clave primaria |
| `event_id` | `evento_id` | INT | FK a eventos |
| `player_id` | `jugador_id` | INT | FK a jugadores |
| `attended` | `asistio` | BOOLEAN | Asistió o no |
| `notes` | `notas` | TEXT | Notas |
| `created_at` | `fecha_creacion` | TIMESTAMP | Fecha creación |
| `updated_at` | `fecha_actualizacion` | TIMESTAMP | Fecha actualización |

---

## 🏷️ TABLAS DE CATÁLOGO

### estados_jugador (player_statuses)
| Original | Español |
|----------|---------|
| `name` | `nombre` |
| `color` | `color` |

### estados_pago (payment_statuses)
| Original | Español |
|----------|---------|
| `name` | `nombre` |
| `color` | `color` |

### conceptos_pago (payment_concepts)
| Original | Español |
|----------|---------|
| `name` | `nombre` |
| `description` | `descripcion` |
| `default_amount` | `monto_predeterminado` |
| `is_active` | `esta_activo` |

### tipos_evento (event_types)
| Original | Español |
|----------|---------|
| `name` | `nombre` |

### estados_evento (event_statuses)
| Original | Español |
|----------|---------|
| `name` | `nombre` |

### ubicaciones (locations)
| Original | Español |
|----------|---------|
| `name` | `nombre` (VARCHAR 191) |
| `address` | `direccion` |

---

## 📝 TABLA: logs_auditoria (audit_logs)

| Original | Español | Tipo | Descripción |
|----------|---------|------|-------------|
| `id` | `id` | INT | Clave primaria |
| `user_id` | `usuario_id` | INT | FK a usuarios |
| `action` | `accion` | VARCHAR(50) | Acción realizada |
| `entity_type` | `tipo_entidad` | VARCHAR(50) | Tipo entidad |
| `entity_id` | `entidad_id` | INT | ID entidad |
| `description` | `descripcion` | TEXT | Descripción |
| `old_values` | `valores_antiguos` | TEXT | Valores viejos (JSON) |
| `new_values` | `valores_nuevos` | TEXT | Valores nuevos (JSON) |
| `ip_address` | `direccion_ip` | VARCHAR(45) | IP usuario |
| `user_agent` | `user_agent` | TEXT | User agent |
| `created_at` | `fecha_creacion` | TIMESTAMP | Fecha creación |

---

## 🎯 VALORES DE DATOS SEMILLA

### Roles
- `super_admin` → Súper administrador
- `admin` → Administrador
- `player` → `jugador`

### Estados de Jugador
- `al_dia` → Al día (verde)
- `debe` → Debe (rojo)
- `inactivo` → Inactivo (gris)
- `lesionado` → Lesionado (naranja)

### Estados de Pago
- `pendiente` → Pendiente (naranja)
- `pagado` → Pagado (verde)
- `vencido` → Vencido (rojo)
- `parcial` → Parcial (azul)
- `cancelado` → Cancelado (gris)

### Tipos de Evento
- `partido` → Partido
- `entrenamiento` → Entrenamiento
- `amistoso` → Amistoso
- `torneo` → Torneo

### Estados de Evento
- `programado` → Programado
- `jugado` → Jugado
- `cancelado` → Cancelado
- `postergado` → Postergado

---

## 📌 NOTAS IMPORTANTES

1. **Compatibilidad**: Script compatible con MySQL 5.5.28
2. **Charset**: utf8mb4_unicode_ci para soporte completo de caracteres
3. **Engine**: InnoDB para soporte de transacciones y FK
4. **Timestamps**: Solo una columna TIMESTAMP con CURRENT_TIMESTAMP (limitación MySQL 5.5)
5. **Índices UNIQUE**: VARCHAR máximo 191 caracteres con utf8mb4 (límite 767 bytes)
6. **Claves foráneas**: ON DELETE CASCADE en relaciones críticas
7. **Índices**: Optimizados para consultas frecuentes

---

## 🚀 INSTRUCCIONES DE USO

```sql
-- 1. Conectar a MySQL
mysql -u root -p

-- 2. Crear la base de datos (si no existe)
CREATE DATABASE IF NOT EXISTS isotopos 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- 3. Ejecutar el script
SOURCE c:/Users/Usuario/Desktop/isotopos/database/schema_mysql_espanol.sql;

-- 4. Verificar tablas creadas
USE isotopos;
SHOW TABLES;
```

---

**Fecha de creación**: 5 de Mayo 2026  
**Versión**: 1.0  
**Autor**: GitHub Copilot  
**Proyecto**: Isótopos FC - Sistema de Gestión
