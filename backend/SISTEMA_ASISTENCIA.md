# Sistema de Valores de Asistencia - Actualización

## 📋 Nuevo Esquema de Valores

El campo `asistio` en la tabla `asistentes_evento` ahora utiliza el siguiente sistema:

| Valor | Descripción | Quién lo establece |
|-------|-------------|-------------------|
| **0** | Sin confirmación del jugador (por defecto) | Sistema |
| **1** | El jugador confirma que asistirá | Jugador |
| **2** | Asistió (confirmación real) | Administrador |
| **3** | No asistió (confirmación real) | Administrador |

## 🔄 Cambios Realizados

### 1. Base de Datos

#### Migración SQL
- **Archivo**: `database/migrations/update_attendance_values.sql`
- Cambia el tipo de columna de `BOOLEAN` a `TINYINT DEFAULT 0`
- Agrega constraint para validar valores permitidos (0, 1, 2, 3)
- Convierte valores existentes al nuevo esquema
- Incluye comentarios para documentar cada valor

#### Schema Principal
- **Archivo**: `database/schema_mysql_espanol.sql`
- Actualizado para reflejar el nuevo tipo de dato
- Documentación completa de valores en comentarios

### 2. Backend - Controladores

#### events.controller.js

**`confirmAttendance()` - POST /api/events/:eventId/attendance**
- Usado por **jugadores** para confirmar su asistencia
- `attending: true` → establece valor `1` (confirma asistir)
- `attending: false` → establece valor `0` (cancela confirmación)

```javascript
// Ejemplo de uso desde el frontend (jugador)
POST /api/events/123/attendance
Body: { "attending": true }  // Establece asistio = 1
```

**`confirmRealAttendance()` - PUT /api/events/:eventId/attendance/:playerId**
- Usado por **administradores** para confirmar asistencia real
- `attended: true` → establece valor `2` (asistió)
- `attended: false` → establece valor `3` (no asistió)
- `attended: null` → establece valor `0` (resetear a sin confirmación)

```javascript
// Ejemplo de uso desde el frontend (admin)
PUT /api/events/123/attendance/456
Body: { "attended": true }  // Establece asistio = 2
```

**`getEventAttendance()` - GET /api/events/:eventId/attendance**
- Devuelve la lista de todos los jugadores con su estado de asistencia
- El campo `attendance_status` contiene el valor (0, 1, 2, o 3)

#### dashboard.controller.js

**`getAttendanceStats()` - GET /api/dashboard/attendance-stats**
- Actualizado para contar correctamente:
  - `attended`: jugadores con `asistio = 2` (confirmados por admin)
  - `not_attended`: jugadores con `asistio = 3` (confirmados por admin)
  - `confirmed`: jugadores con `asistio = 1` (confirmaron asistir)
- Promedio ahora se calcula solo con `asistio = 2`

**`getEventsCurrentMonth()` - GET /api/dashboard/events-current-month**
- Actualizado para mostrar conteos correctos de asistencias:
  - `attended`: cuenta `asistio = 2`
  - `not_attended`: cuenta `asistio = 3`

## 📱 Flujo de Uso

### Escenario 1: Jugador Confirma Asistencia
1. **Estado inicial**: `asistio = 0` (sin confirmación)
2. **Jugador accede a su pantalla** y confirma que va
3. **Sistema actualiza**: `asistio = 1` (jugador confirma)
4. **En el evento**, admin marca quien asistió
5. **Sistema actualiza**: `asistio = 2` (asistió) o `3` (no asistió)

### Escenario 2: Admin Marca Asistencia Directamente
1. **Estado inicial**: `asistio = 0` (sin confirmación)
2. **Jugador no confirma** (queda en 0)
3. **En el evento**, admin marca asistencia
4. **Sistema actualiza**: `asistio = 2` (asistió) o `3` (no asistió)

### Escenario 3: Jugador Cancela Confirmación
1. **Estado inicial**: `asistio = 1` (había confirmado)
2. **Jugador cancela** su confirmación
3. **Sistema actualiza**: `asistio = 0` (sin confirmación)

## 🎯 Ventajas del Nuevo Sistema

1. **Diferenciación Clara**: Separa la confirmación del jugador de la asistencia real
2. **Valor por Defecto**: Todos los registros inician en 0 (sin confirmación)
3. **Auditoría**: Se puede saber quién confirmó pero no asistió (era 1, ahora es 3)
4. **Estadísticas Precisas**: Las métricas se basan en asistencia real (valor 2)
5. **Flexibilidad**: Admin puede resetear estados si es necesario

## 🔧 Instrucciones de Implementación

### 1. Ejecutar Migración
```bash
# Conectar a MySQL
mysql -u root -p isotopos < database/migrations/update_attendance_values.sql
```

### 2. Reiniciar Backend
```bash
cd backend
npm start
```

### 3. Frontend (Actualizar Interfaces)
- **Pantalla Jugador**: Botón "Confirmar Asistencia" debe enviar `attending: true`
- **Pantalla Admin**: Debe poder marcar `attended: true/false/null`
- **Lista de Asistencias**: Mostrar iconos/estados según valor:
  - 0: ⚪ Sin confirmación
  - 1: 🔵 Confirmó asistir
  - 2: ✅ Asistió
  - 3: ❌ No asistió

## 🧪 Testing

### Verificar Migración
```sql
-- Ver estadísticas de valores actuales
SELECT 
  asistio,
  COUNT(*) as total,
  CASE asistio
    WHEN 0 THEN 'Sin confirmación'
    WHEN 1 THEN 'Jugador confirma asistir'
    WHEN 2 THEN 'Asistió'
    WHEN 3 THEN 'No asistió'
  END as descripcion
FROM asistentes_evento
GROUP BY asistio;
```

### Pruebas de API
```bash
# Ejecutar script de tests
cd backend
./test-endpoints.bat  # Windows
# o
./test-endpoints.sh   # Linux/Mac
```

## 📝 Notas Importantes

- ⚠️ **Migración de datos**: Los registros existentes se convierten automáticamente
- ⚠️ **Constraint**: La base de datos valida que solo se permitan valores 0, 1, 2, 3
- ⚠️ **Default**: Nuevos registros automáticamente inician en 0
- ✅ **Retrocompatibilidad**: El frontend necesita actualizarse para usar correctamente los nuevos valores

## 🔗 Archivos Modificados

1. `database/migrations/update_attendance_values.sql` (nuevo)
2. `database/schema_mysql_espanol.sql`
3. `backend/src/controllers/events.controller.js`
4. `backend/src/controllers/dashboard.controller.js`

---

**Fecha**: Mayo 2026  
**Version**: 2.0 - Sistema de Asistencia Mejorado
