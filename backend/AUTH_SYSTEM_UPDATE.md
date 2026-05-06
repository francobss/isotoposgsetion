# Sistema de Autenticación Actualizado

**Fecha de actualización:** 2026-04-29

## 🔄 Cambios Implementados

### 1. Sistema de Login

**ANTES:**
- Login con email + password
- Email obligatorio para todos los usuarios

**AHORA:**
- Login con **username** + **password**
- Username generado automáticamente: `primera letra del nombre + apellido`
- Password = últimos 4 dígitos del DNI

### 2. Campos de Jugador

**Obligatorios:**
- `first_name` (nombre)
- `last_name` (apellido)
- `dni` (documento único)

**Opcionales:**
- `phone` (teléfono)
- `birth_date` (fecha de nacimiento)
- `position` (posición)
- `jersey_number` (número de camiseta)

**Eliminados:**
- ❌ `email`
- ❌ `emergency_contact`
- ❌ `emergency_phone`
- ❌ `medical_notes`

---

## 📝 Ejemplos de Uso

### 1. Login

**Endpoint:** `POST /api/auth/login`

**Body:**
```json
{
  "username": "jperez",
  "password": "5678"
}
```

**Ejemplo con curl:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "jperez",
    "password": "5678"
  }'
```

**Respuesta exitosa:**
```json
{
  "message": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "jperez",
    "email": null,
    "role": "player",
    "player": {
      "player_id": 1,
      "first_name": "Juan",
      "last_name": "Pérez",
      "dni": "12345678",
      "phone": "555-1234",
      "position": "delantero",
      "jersey_number": 10,
      "profile_photo": null
    }
  }
}
```

---

### 2. Crear Jugador (solo admins)

**Endpoint:** `POST /api/players`

**Headers:**
```
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json
```

**Body:**
```json
{
  "first_name": "Juan",
  "last_name": "Pérez",
  "dni": "12345678",
  "phone": "555-1234",
  "birth_date": "2000-05-15",
  "position": "delantero",
  "jersey_number": 10
}
```

**Ejemplo con curl:**
```bash
curl -X POST http://localhost:3000/api/players \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Juan",
    "last_name": "Pérez",
    "dni": "12345678",
    "phone": "555-1234",
    "position": "delantero",
    "jersey_number": 10
  }'
```

**Respuesta exitosa:**
```json
{
  "message": "Jugador creado exitosamente",
  "player": {
    "player_id": 1,
    "user_id": 5,
    "first_name": "Juan",
    "last_name": "Pérez",
    "dni": "12345678",
    "username": "jperez",
    "phone": "555-1234",
    "position": "delantero",
    "jersey_number": 10
  },
  "credentials": {
    "username": "jperez",
    "password": "5678",
    "message": "Guarda estas credenciales. El jugador debe usarlas para iniciar sesión."
  }
}
```

---

### 3. Crear Múltiples Jugadores

**Endpoint:** `POST /api/players/bulk`

**Headers:**
```
Authorization: Bearer {TOKEN_ADMIN}
Content-Type: application/json
```

**Body:**
```json
{
  "players": [
    {
      "first_name": "Juan",
      "last_name": "Pérez",
      "dni": "12345678",
      "phone": "555-1234",
      "position": "delantero",
      "jersey_number": 10
    },
    {
      "first_name": "María",
      "last_name": "García",
      "dni": "87654321",
      "phone": "555-5678",
      "position": "defensa",
      "jersey_number": 5
    },
    {
      "first_name": "Carlos",
      "last_name": "López",
      "dni": "11223344",
      "position": "mediocampista"
    }
  ]
}
```

**Ejemplo con curl:**
```bash
curl -X POST http://localhost:3000/api/players/bulk \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "players": [
      {
        "first_name": "Juan",
        "last_name": "Pérez",
        "dni": "12345678",
        "position": "delantero",
        "jersey_number": 10
      },
      {
        "first_name": "María",
        "last_name": "García",
        "dni": "87654321",
        "position": "defensa",
        "jersey_number": 5
      }
    ]
  }'
```

**Respuesta exitosa:**
```json
{
  "message": "2 jugadores creados exitosamente",
  "results": {
    "created": [
      {
        "player_id": 1,
        "username": "jperez",
        "first_name": "Juan",
        "last_name": "Pérez",
        "dni": "12345678"
      },
      {
        "player_id": 2,
        "username": "mgarcia",
        "first_name": "María",
        "last_name": "García",
        "dni": "87654321"
      }
    ],
    "errors": []
  },
  "note": "Cada jugador usa su username (primera letra + apellido) y contraseña = últimos 4 dígitos del DNI"
}
```

---

## 🔐 Generación de Credenciales

### Username
Se genera automáticamente con el formato:
```
primera_letra_nombre + apellido_completo
```

**Ejemplos:**
- Juan Pérez → `jperez`
- María García → `mgarcia`
- Carlos Rodríguez → `crodriguez`
- Ana De La Cruz → `delาcruz` (sin espacios)

### Password
Se toman los **últimos 4 dígitos del DNI**:

**Ejemplos:**
- DNI: `12345678` → Password: `5678`
- DNI: `87654321` → Password: `4321`
- DNI: `1122334` → Password: `2334`

---

## 🗄️ Migración de Base de Datos

### Ejecutar Migración

```bash
# Conectar a MySQL
mysql -u root -p

# Ejecutar script de migración
source backend/migrations/add_username_to_users.sql
```

### Verificación Post-Migración

```sql
-- Verificar que todos los usuarios tienen username
SELECT * FROM users WHERE username IS NULL;
-- Debe retornar 0 filas

-- Verificar usernames duplicados
SELECT username, COUNT(*) as count 
FROM users 
GROUP BY username 
HAVING count > 1;
-- Debe retornar 0 filas

-- Listar todos los usuarios con usernames
SELECT 
  u.id,
  u.username,
  u.email,
  r.name as role,
  p.first_name,
  p.last_name,
  p.dni
FROM users u
LEFT JOIN roles r ON u.role_id = r.id
LEFT JOIN players p ON u.id = p.user_id
ORDER BY r.name, u.username;
```

---

## ⚠️ Validaciones Implementadas

### Crear Jugador

1. ✅ **Nombre, apellido y DNI son obligatorios**
   - Error 400 si falta alguno

2. ✅ **Username único**
   - Error 409 si el username ya existe
   - Mensaje: "El username 'jperez' ya existe. Verifica el nombre y apellido."

3. ✅ **DNI único**
   - Error 409 si el DNI ya está registrado
   - Mensaje: "El DNI ya está registrado"

4. ✅ **Número de camiseta único** (opcional)
   - Error 409 si el número ya está en uso
   - Mensaje: "El número de camiseta ya está en uso"

### Login

1. ✅ **Username y password requeridos**
   - Error 400 si falta alguno

2. ✅ **Usuario activo**
   - Error 403 si el usuario está inactivo
   - Mensaje: "Usuario inactivo. Contacte al administrador."

3. ✅ **Credenciales válidas**
   - Error 401 si username o password incorrectos
   - Mensaje: "Usuario o contraseña incorrectos"

---

## 📊 Endpoints Actualizados

### Autenticación

| Método | Endpoint | Autenticación | Descripción |
|--------|----------|---------------|-------------|
| POST | `/api/auth/login` | No | Login con username/password |
| POST | `/api/auth/logout` | Sí | Cerrar sesión |
| GET | `/api/auth/me` | Sí | Datos del usuario autenticado |

### Jugadores (Admin)

| Método | Endpoint | Rol | Descripción |
|--------|----------|-----|-------------|
| GET | `/api/players` | Admin | Listar jugadores |
| POST | `/api/players` | Admin | Crear jugador |
| POST | `/api/players/bulk` | Admin | Crear múltiples jugadores |

### Jugadores (Self-Service)

| Método | Endpoint | Rol | Descripción |
|--------|----------|-----|-------------|
| GET | `/api/players/me` | Player | Mi perfil |
| GET | `/api/players/me/payments` | Player | Mis pagos |
| GET | `/api/players/me/events` | Player | Mis eventos |
| GET | `/api/players/me/attendance` | Player | Mi asistencia |

---

## 🔧 Testing

### Variables de Entorno

Asegúrate de tener configurado:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=isotopos
JWT_SECRET=tu_secret_key_seguro
PORT=3000
```

### Pruebas Básicas

```bash
# 1. Crear un jugador (como admin)
curl -X POST http://localhost:3000/api/players \
  -H "Authorization: Bearer {TOKEN_ADMIN}" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "Player",
    "dni": "99999999",
    "position": "arquero",
    "jersey_number": 1
  }'

# 2. Login como el jugador creado
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "tplayer",
    "password": "9999"
  }'

# 3. Obtener mi perfil (como jugador)
curl -X GET http://localhost:3000/api/players/me \
  -H "Authorization: Bearer {TOKEN_JUGADOR}"
```

---

## 📋 Checklist de Implementación

- [x] Script de migración SQL creado
- [x] Tabla `users` con campo `username`
- [x] Email ahora es opcional
- [x] Controller `auth.controller.js` actualizado
- [x] Controller `players.controller.js` actualizado
- [x] Validadores actualizados (sin email)
- [x] Rutas actualizadas
- [x] Error `role_name` corregido a `name`
- [x] Generación automática de username
- [x] Password = últimos 4 dígitos del DNI
- [x] Documentación completa

---

## 🚀 Próximos Pasos

1. **Ejecutar migración SQL**
   ```bash
   mysql -u root -p < backend/migrations/add_username_to_users.sql
   ```

2. **Reiniciar servidor backend**
   ```bash
   cd backend
   npm run dev
   ```

3. **Actualizar frontend** (próxima tarea)
   - Cambiar formulario de login (username en lugar de email)
   - Actualizar formulario de crear jugador
   - Mostrar credenciales generadas al crear jugador

4. **Testing completo**
   - Probar login con nuevas credenciales
   - Probar creación de jugadores
   - Verificar validaciones

---

## 📞 Soporte

Si encuentras algún problema:

1. Verifica que la migración SQL se ejecutó correctamente
2. Revisa los logs del servidor: `npm run dev`
3. Verifica que los tokens JWT sean válidos
4. Comprueba que el usuario tenga el rol adecuado

**Errores comunes:**

- `Unknown column 'role_name'` → Ya corregido, usa `name`
- `Username already exists` → El nombre + apellido genera un username duplicado
- `DNI already registered` → El DNI ya existe en la base de datos
- `Invalid token` → El token JWT expiró o es inválido
