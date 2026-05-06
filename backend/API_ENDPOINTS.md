# API Endpoints - Documentación y Ejemplos

Esta documentación contiene todos los endpoints implementados con ejemplos de uso.

## Base URL
```
http://localhost:3000/api
```

## Autenticación

Todos los endpoints requieren un token JWT en el header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 1. Dashboard Admin - Estadísticas

### GET `/api/dashboard/stats`

**Descripción:** Obtiene estadísticas generales para el dashboard de administrador.

**Permisos:** `super_admin`, `admin`

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/dashboard/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Respuesta exitosa (200):**
```json
{
  "totalPlayers": 48,
  "activePlayers": 45,
  "inactivePlayers": 3,
  "playersThisMonth": 4,
  "paymentsThisMonth": {
    "total": 12450,
    "paid": 15,
    "pending": 5,
    "target": 48
  },
  "upcomingEvents": 3,
  "totalDebt": 2100,
  "playersInDebt": 5
}
```

---

## 2. Dashboard Admin - Actividad Reciente

### GET `/api/dashboard/activity`

**Descripción:** Obtiene las últimas 10 actividades del sistema desde el audit log.

**Permisos:** `super_admin`, `admin`

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/dashboard/activity \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Respuesta exitosa (200):**
```json
[
  {
    "type": "payment",
    "icon": "DollarSign",
    "message": "Nuevo pago registrado",
    "timestamp": "2026-04-29T10:30:00.000Z",
    "relativeTime": "Hace 2 horas"
  },
  {
    "type": "player",
    "icon": "UserPlus",
    "message": "Nuevo jugador registrado",
    "timestamp": "2026-04-29T05:00:00.000Z",
    "relativeTime": "Hace 5 horas"
  },
  {
    "type": "event",
    "icon": "Calendar",
    "message": "Nuevo evento creado",
    "timestamp": "2026-04-28T14:30:00.000Z",
    "relativeTime": "Ayer"
  }
]
```

---

## 3. Dashboard Admin - Gráfico de Pagos

### GET `/api/dashboard/payments-chart`

**Descripción:** Obtiene datos de pagos del año actual para generar gráficos.

**Permisos:** `super_admin`, `admin`

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/dashboard/payments-chart \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Respuesta exitosa (200):**
```json
{
  "months": ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
  "paid": [10, 12, 11, 15, 8, 0, 0, 0, 0, 0, 0, 0],
  "pending": [2, 1, 3, 5, 12, 0, 0, 0, 0, 0, 0, 0],
  "amounts": {
    "paid": [5000, 6000, 5500, 7500, 4000, 0, 0, 0, 0, 0, 0, 0],
    "pending": [1000, 500, 1500, 2500, 6000, 0, 0, 0, 0, 0, 0, 0]
  }
}
```

---

## 4. Eventos - Listar

### GET `/api/events`

**Descripción:** Lista eventos futuros, opcionalmente filtrados por tipo.

**Permisos:** Cualquier usuario autenticado

**Query params:**
- `type` (opcional): `partido`, `entrenamiento`, `amistoso`, `torneo`

**Ejemplo cURL:**
```bash
# Listar todos los eventos
curl -X GET http://localhost:3000/api/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Filtrar solo partidos
curl -X GET "http://localhost:3000/api/events?type=partido" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Filtrar solo entrenamientos
curl -X GET "http://localhost:3000/api/events?type=entrenamiento" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Respuesta exitosa (200):**
```json
[
  {
    "event_id": 1,
    "event_type": "partido",
    "title": "vs Átomos",
    "event_date": "2026-05-01",
    "event_time": "18:00:00",
    "location": "Estadio Springfield",
    "opponent": "Átomos FC",
    "notes": "Partido de liga",
    "created_at": "2026-04-20T10:00:00.000Z"
  },
  {
    "event_id": 2,
    "event_type": "entrenamiento",
    "title": "Entrenamiento Táctico",
    "event_date": "2026-05-03",
    "event_time": "19:00:00",
    "location": "Cancha Municipal",
    "opponent": null,
    "notes": "Enfoque en jugadas de estrategia",
    "created_at": "2026-04-22T12:00:00.000Z"
  }
]
```

---

## 5. Eventos - Crear

### POST `/api/events`

**Descripción:** Crea un nuevo evento (partido o entrenamiento).

**Permisos:** `super_admin`, `admin`

**Body (JSON):**
```json
{
  "event_type": "partido",
  "title": "vs Átomos",
  "event_date": "2026-05-01",
  "event_time": "18:00",
  "location": "Estadio Springfield",
  "opponent": "Átomos FC",
  "notes": "Partido de liga"
}
```

**Validaciones:**
- `event_type`: Requerido, debe ser `partido`, `entrenamiento`, `amistoso` o `torneo`
- `title`: Requerido, mínimo 3 caracteres
- `event_date`: Requerido, formato ISO8601 (YYYY-MM-DD)
- `event_time`: Requerido, formato HH:MM (24 horas)
- `location`: Requerido
- `opponent`: Opcional (recomendado para partidos)
- `notes`: Opcional

**Ejemplo cURL:**
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "event_type": "partido",
    "title": "vs Átomos",
    "event_date": "2026-05-01",
    "event_time": "18:00",
    "location": "Estadio Springfield",
    "opponent": "Átomos FC",
    "notes": "Partido de liga"
  }'
```

**Respuesta exitosa (201):**
```json
{
  "event_id": 3,
  "event_type": "partido",
  "title": "vs Átomos",
  "event_date": "2026-05-01",
  "event_time": "18:00:00",
  "location": "Estadio Springfield",
  "opponent": "Átomos FC",
  "notes": "Partido de liga",
  "created_at": "2026-04-29T15:30:00.000Z"
}
```

**Respuesta de error (400):**
```json
{
  "error": "Errores de validación",
  "details": [
    {
      "msg": "El título debe tener al menos 3 caracteres",
      "param": "title",
      "location": "body"
    }
  ]
}
```

---

## 6. Dashboard Player - Mi Perfil

### GET `/api/players/me`

**Descripción:** Obtiene información del perfil del jugador autenticado.

**Permisos:** `player` (o cualquier rol)

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/players/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Respuesta exitosa (200):**
```json
{
  "player_id": 1,
  "user_id": 5,
  "first_name": "Juan",
  "last_name": "Pérez",
  "email": "juan@example.com",
  "phone": "555-1234",
  "position": "Delantero",
  "jersey_number": 10,
  "profile_photo": "/uploads/players/photo.jpg",
  "birth_date": "1995-03-15",
  "is_active": true,
  "created_at": "2025-01-10T00:00:00.000Z",
  "stats": {
    "totalMatches": 12,
    "totalTrainings": 30,
    "attendanceRate": 85
  },
  "payment_status": "up_to_date"
}
```

**Posibles valores de `payment_status`:**
- `up_to_date`: Al día con los pagos
- `pending`: Tiene pagos pendientes no vencidos
- `overdue`: Tiene pagos vencidos

---

## 7. Dashboard Player - Mis Pagos

### GET `/api/players/me/payments`

**Descripción:** Obtiene el historial de pagos del jugador autenticado (últimos 10).

**Permisos:** `player` (o cualquier rol)

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/players/me/payments \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Respuesta exitosa (200):**
```json
[
  {
    "payment_id": 1,
    "concept": "Cuota Mensual",
    "amount": 500,
    "due_date": "2026-04-30",
    "paid_date": "2026-04-25",
    "status": "pagado",
    "receipt_url": "REF-2026-04-123"
  },
  {
    "payment_id": 2,
    "concept": "Cuota Mensual",
    "amount": 500,
    "due_date": "2026-03-30",
    "paid_date": "2026-03-28",
    "status": "pagado",
    "receipt_url": "REF-2026-03-098"
  },
  {
    "payment_id": 3,
    "concept": "Indumentaria",
    "amount": 800,
    "due_date": "2026-02-15",
    "paid_date": null,
    "status": "pendiente",
    "receipt_url": null
  }
]
```

---

## 8. Dashboard Player - Mis Eventos

### GET `/api/players/me/events`

**Descripción:** Obtiene los próximos 5 eventos del jugador autenticado.

**Permisos:** `player` (o cualquier rol)

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/players/me/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Respuesta exitosa (200):**
```json
[
  {
    "event_id": 1,
    "event_type": "partido",
    "title": "vs Átomos",
    "event_date": "2026-05-01",
    "event_time": "18:00:00",
    "location": "Estadio Springfield",
    "attendance_status": "confirmed"
  },
  {
    "event_id": 2,
    "event_type": "entrenamiento",
    "title": "Entrenamiento Táctico",
    "event_date": "2026-05-03",
    "event_time": "19:00:00",
    "location": "Cancha Municipal",
    "attendance_status": "pending"
  }
]
```

**Posibles valores de `attendance_status`:**
- `pending`: Asistencia no confirmada
- `confirmed`: Confirmó asistencia
- `absent`: Marcado como ausente

---

## 9. Dashboard Player - Mis Asistencias

### GET `/api/players/me/attendance`

**Descripción:** Obtiene el registro de asistencias del jugador (últimos 7 días + estadísticas).

**Permisos:** `player` (o cualquier rol)

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/players/me/attendance \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Respuesta exitosa (200):**
```json
{
  "weeklyGrid": [
    {
      "day": "Lun",
      "date": "2026-04-21",
      "attended": true,
      "event_type": "entrenamiento"
    },
    {
      "day": "Mar",
      "date": "2026-04-22",
      "attended": false,
      "event_type": null
    },
    {
      "day": "Mié",
      "date": "2026-04-23",
      "attended": true,
      "event_type": "entrenamiento"
    },
    {
      "day": "Jue",
      "date": "2026-04-24",
      "attended": false,
      "event_type": null
    },
    {
      "day": "Vie",
      "date": "2026-04-25",
      "attended": true,
      "event_type": "partido"
    },
    {
      "day": "Sáb",
      "date": "2026-04-26",
      "attended": true,
      "event_type": "partido"
    },
    {
      "day": "Dom",
      "date": "2026-04-27",
      "attended": false,
      "event_type": null
    }
  ],
  "stats": {
    "thisWeek": 4,
    "thisMonth": 18,
    "rate": 85
  }
}
```

---

## Errores Comunes

### 401 Unauthorized
```json
{
  "error": "Token no proporcionado"
}
```
o
```json
{
  "error": "Token inválido o expirado"
}
```

### 403 Forbidden
```json
{
  "error": "No tienes permisos para esta acción"
}
```

### 404 Not Found
```json
{
  "error": "Perfil de jugador no encontrado"
}
```

### 500 Internal Server Error
```json
{
  "error": "Error en el servidor"
}
```

---

## Colección de Postman

Para importar en Postman, crea una nueva colección con estas variables:

**Variables de entorno:**
- `baseUrl`: `http://localhost:3000/api`
- `token`: `YOUR_JWT_TOKEN`

Luego crea requests usando `{{baseUrl}}` y `{{token}}`.

**Ejemplo de header global:**
```
Authorization: Bearer {{token}}
```

---

## Testing Rápido

### 1. Login (obtener token)
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@isotopos.com",
    "password": "Admin123!"
  }'
```

Guarda el token de la respuesta.

### 2. Probar endpoints

Reemplaza `YOUR_JWT_TOKEN` con el token obtenido:

```bash
# Dashboard stats
curl -X GET http://localhost:3000/api/dashboard/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Actividad
curl -X GET http://localhost:3000/api/dashboard/activity \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Gráfico de pagos
curl -X GET http://localhost:3000/api/dashboard/payments-chart \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Listar eventos
curl -X GET http://localhost:3000/api/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Perfil del jugador (requiere cuenta de player)
curl -X GET http://localhost:3000/api/players/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Notas Técnicas

1. **Timezone:** Todas las fechas/horas están en UTC
2. **Formato de fecha:** ISO8601 (YYYY-MM-DD)
3. **Formato de hora:** 24 horas (HH:MM:SS)
4. **Encoding:** UTF-8
5. **Content-Type:** `application/json`
6. **Paginación:** No implementada aún (límites fijos por endpoint)
7. **Rate limiting:** No implementado

---

## Endpoints Existentes (no modificados)

- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario
- `GET /api/players` - Listar todos los jugadores (admin)
- `GET /api/payments` - Listar pagos (admin)
- `GET /api/dashboard/admin` - Dashboard antiguo (deprecated, usar `/stats`)
