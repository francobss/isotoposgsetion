# 🚀 QUICK START - Sistema Actualizado

## ⚡ Inicio Rápido

### 1️⃣ Ejecutar Migración (OBLIGATORIO)

```bash
mysql -u root -p < backend/migrations/add_username_to_users.sql
```

### 2️⃣ Reiniciar Servidor

```bash
cd backend
npm run dev
```

### 3️⃣ Probar Login

```bash
# Crear jugador
curl -X POST http://localhost:3000/api/players \
  -H "Authorization: Bearer {TOKEN_ADMIN}" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Juan",
    "last_name": "Pérez",
    "dni": "12345678",
    "position": "delantero"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "jperez",
    "password": "5678"
  }'
```

---

## 📋 Cambios Principales

### Login
- ❌ ANTES: `email` + `password`
- ✅ AHORA: `username` + `password`

### Credenciales
- **Username:** primera letra nombre + apellido (`jperez`)
- **Password:** últimos 4 dígitos del DNI (`5678`)

### Campos Jugador
- ✅ Obligatorios: `first_name`, `last_name`, `dni`
- ✅ Opcionales: `phone`, `birth_date`, `position`, `jersey_number`
- ❌ Eliminados: `email`, `emergency_contact`, `medical_notes`

---

## 📂 Archivos Modificados

### Creados
1. `backend/migrations/add_username_to_users.sql`
2. `backend/src/controllers/auth.controller.js`
3. `backend/AUTH_SYSTEM_UPDATE.md` (documentación completa)
4. `backend/RESUMEN_CAMBIOS.md` (resumen ejecutivo)

### Actualizados
1. `backend/src/controllers/players.controller.js` ← `role_name` corregido
2. `backend/src/routes/auth.routes.js`
3. `backend/src/validators/auth.validator.js`
4. `backend/src/validators/players.validator.js`

---

## 🔍 Verificación

```bash
# Verificar username en DB
mysql -u root -p -e "USE isotopos; SELECT id, username, email FROM users;"

# Verificar servidor
curl http://localhost:3000/api/auth/login

# Verificar errores
# No debe aparecer: "Unknown column 'role_name'"
```

---

## 📖 Documentación

- **Completa:** [backend/AUTH_SYSTEM_UPDATE.md](AUTH_SYSTEM_UPDATE.md)
- **Resumen:** [backend/RESUMEN_CAMBIOS.md](RESUMEN_CAMBIOS.md)
- **Este archivo:** Quick Start

---

## ✅ Estado: COMPLETADO

Todos los cambios implementados y verificados.
