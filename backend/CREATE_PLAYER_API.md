# Endpoint: Crear Jugadores

## POST `/api/players`

Crea un nuevo jugador en el sistema con cuenta de usuario asociada.

### Autenticación Requerida
- **Middleware**: `authenticate` + `authorize('super_admin', 'admin')`
- **Header**: `Authorization: Bearer <token>`

### Request Body

```json
{
  "first_name": "Carlos",
  "last_name": "Méndez",
  "email": "carlos@example.com",
  "phone": "555-9876",
  "birth_date": "1998-05-20",
  "position": "Mediocampista",
  "jersey_number": 8,
  "emergency_contact": "María Méndez",
  "emergency_phone": "555-1111",
  "medical_notes": "Ninguna"
}
```

### Campos Obligatorios
- `first_name`: Nombre (min 2 caracteres)
- `last_name`: Apellido (min 2 caracteres)
- `email`: Email válido y único

### Campos Opcionales
- `phone`: Teléfono
- `birth_date`: Fecha de nacimiento (formato ISO: YYYY-MM-DD)
- `position`: Posición del jugador
- `jersey_number`: Número de camiseta (1-99, único)
- `emergency_contact`: Contacto de emergencia
- `emergency_phone`: Teléfono de emergencia
- `medical_notes`: Notas médicas

### Respuesta Exitosa (201 Created)

```json
{
  "message": "Jugador creado exitosamente",
  "player": {
    "player_id": 10,
    "user_id": 25,
    "first_name": "Carlos",
    "last_name": "Méndez",
    "email": "carlos@example.com",
    "phone": "555-9876",
    "position": "Mediocampista",
    "jersey_number": 8,
    "is_active": true
  },
  "credentials": {
    "email": "carlos@example.com",
    "temporaryPassword": "Isotopo123!",
    "message": "El jugador debe cambiar su contraseña al primer login"
  }
}
```

### Errores Posibles

| Código | Descripción |
|--------|-------------|
| 400 | Datos de validación inválidos |
| 401 | Token no proporcionado o inválido |
| 403 | Usuario no tiene permisos (no es admin) |
| 409 | Email ya registrado |
| 409 | Número de camiseta ya en uso |
| 500 | Error del servidor |

### Ejemplo 400 - Validación

```json
{
  "error": "Error de validación",
  "details": [
    {
      "msg": "El email es requerido",
      "param": "email",
      "location": "body"
    }
  ]
}
```

### Ejemplo 409 - Email Duplicado

```json
{
  "error": "El email ya está registrado"
}
```

### Ejemplo 409 - Jersey Duplicado

```json
{
  "error": "El número de camiseta ya está en uso"
}
```

---

## POST `/api/players/bulk`

Crea múltiples jugadores a la vez.

### Request Body

```json
{
  "players": [
    {
      "first_name": "Juan",
      "last_name": "Pérez",
      "email": "juan@example.com",
      "position": "Delantero",
      "jersey_number": 9
    },
    {
      "first_name": "María",
      "last_name": "García",
      "email": "maria@example.com",
      "position": "Defensa",
      "jersey_number": 4
    }
  ]
}
```

### Validaciones
- Mínimo 1 jugador
- Máximo 50 jugadores por request
- Cada jugador debe tener `first_name`, `last_name` y `email`

### Respuesta Exitosa (201 Created)

```json
{
  "message": "2 jugadores creados exitosamente",
  "results": {
    "created": [
      {
        "player_id": 11,
        "email": "juan@example.com",
        "first_name": "Juan",
        "last_name": "Pérez"
      },
      {
        "player_id": 12,
        "email": "maria@example.com",
        "first_name": "María",
        "last_name": "García"
      }
    ],
    "errors": []
  },
  "credentials": {
    "temporaryPassword": "Isotopo123!",
    "message": "Los jugadores deben cambiar su contraseña al primer login"
  }
}
```

### Respuesta con Errores Parciales

```json
{
  "message": "1 jugadores creados exitosamente",
  "results": {
    "created": [
      {
        "player_id": 11,
        "email": "juan@example.com",
        "first_name": "Juan",
        "last_name": "Pérez"
      }
    ],
    "errors": [
      {
        "email": "maria@example.com",
        "error": "Email ya existe"
      }
    ]
  },
  "credentials": {
    "temporaryPassword": "Isotopo123!",
    "message": "Los jugadores deben cambiar su contraseña al primer login"
  }
}
```

---

## Ejemplos cURL

### Crear un jugador individual

```bash
curl -X POST http://localhost:3000/api/players \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "first_name": "Carlos",
    "last_name": "Méndez",
    "email": "carlos@example.com",
    "phone": "555-9876",
    "birth_date": "1998-05-20",
    "position": "Mediocampista",
    "jersey_number": 8,
    "emergency_contact": "María Méndez",
    "emergency_phone": "555-1111",
    "medical_notes": "Ninguna"
  }'
```

### Crear jugador mínimo (solo campos requeridos)

```bash
curl -X POST http://localhost:3000/api/players \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "first_name": "Pedro",
    "last_name": "López",
    "email": "pedro@example.com"
  }'
```

### Crear múltiples jugadores

```bash
curl -X POST http://localhost:3000/api/players/bulk \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "players": [
      {
        "first_name": "Juan",
        "last_name": "Pérez",
        "email": "juan@example.com",
        "jersey_number": 9
      },
      {
        "first_name": "María",
        "last_name": "García",
        "email": "maria@example.com",
        "jersey_number": 4
      },
      {
        "first_name": "Luis",
        "last_name": "Martínez",
        "email": "luis@example.com",
        "jersey_number": 10
      }
    ]
  }'
```

### Probar validación (error esperado)

```bash
curl -X POST http://localhost:3000/api/players \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "first_name": "X",
    "last_name": "Y",
    "email": "invalid-email"
  }'
```

**Respuesta esperada:** 400 Bad Request con detalles de validación

---

## Flujo de Creación

1. ✅ **Validación de datos** (express-validator)
2. ✅ **Verificar email único** en tabla `users`
3. ✅ **Verificar jersey_number único** (si se proporciona)
4. ✅ **Crear usuario** con contraseña temporal `Isotopo123!`
5. ✅ **Obtener status_id** por defecto (activo)
6. ✅ **Crear jugador** en tabla `players`
7. ✅ **Log de auditoría** con información del admin que creó
8. ✅ **Retornar credenciales** temporales

---

## Seguridad

- ✅ Contraseñas hasheadas con bcrypt (10 rounds)
- ✅ Solo admin/super_admin pueden crear jugadores
- ✅ Validación de email único
- ✅ Validación de jersey_number único
- ✅ Transacciones SQL (rollback en caso de error)
- ✅ Log de auditoría completo
- ✅ Sanitización de inputs (express-validator)

---

## Logs de Auditoría

Cada creación de jugador registra:

```javascript
{
  userId: <admin_que_creó>,
  action: 'create_player',
  entityType: 'player',
  entityId: <player_id>,
  description: "Jugador Carlos Méndez creado",
  newValues: {
    player_id: 10,
    user_id: 25,
    email: "carlos@example.com",
    first_name: "Carlos",
    last_name: "Méndez"
  },
  ipAddress: "192.168.1.100",
  userAgent: "Mozilla/5.0..."
}
```

---

## Testing

### Para Windows (test-endpoints.bat)

Agregar al archivo `test-endpoints.bat`:

```bat
echo.
echo ========================================
echo   TEST: Crear Jugador
echo ========================================
curl -X POST http://localhost:3000/api/players ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer %TOKEN%" ^
  -d "{\"first_name\":\"Test\",\"last_name\":\"Player\",\"email\":\"test%RANDOM%@example.com\",\"jersey_number\":99}"
```

### Para Linux/Mac (test-endpoints.sh)

Agregar al archivo `test-endpoints.sh`:

```bash
echo ""
echo "========================================"
echo "  TEST: Crear Jugador"
echo "========================================"
curl -X POST http://localhost:3000/api/players \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"first_name\":\"Test\",
    \"last_name\":\"Player\",
    \"email\":\"test$RANDOM@example.com\",
    \"jersey_number\":99
  }"
```
