# 🚀 Guía de Inicio Rápido - Backend Isótopos

## ✅ Pre-requisitos

- ✅ Node.js v16+ instalado
- ✅ MySQL 8.0+ corriendo
- ✅ Base de datos `isotopos` creada con schema
- ✅ Variables de entorno configuradas

---

## 📦 Instalación

```bash
cd backend
npm install
```

---

## ⚙️ Configuración

Crea/verifica el archivo `.env`:

```env
# Base de datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=isotopos

# JWT
JWT_SECRET=tu_secret_super_seguro_aqui
JWT_EXPIRES_IN=7d

# Servidor
PORT=3000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:5173
```

---

## 🗄️ Base de Datos

Asegúrate de que la base de datos esté inicializada:

```bash
mysql -u root -p < database/schema.sql
```

Esto crea:
- 17 tablas
- Datos seed (roles, statuses, conceptos, etc.)
- Usuario admin por defecto: `admin@isotopos.com` / `Admin123!`

---

## ▶️ Iniciar Servidor

### Modo desarrollo (con auto-reload)
```bash
npm run dev
```

### Modo producción
```bash
npm start
```

El servidor estará disponible en: **http://localhost:3000**

---

## 🧪 Probar Endpoints

### Opción 1: Script automático (Windows)
```bash
test-endpoints.bat
```

### Opción 2: Script automático (Linux/Mac)
```bash
chmod +x test-endpoints.sh
./test-endpoints.sh
```

### Opción 3: Manual con cURL

#### 1. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@isotopos.com","password":"Admin123!"}'
```

Guarda el token de la respuesta.

#### 2. Probar endpoint (reemplaza TOKEN)
```bash
curl http://localhost:3000/api/dashboard/stats \
  -H "Authorization: Bearer TOKEN"
```

---

## 📋 Endpoints Disponibles

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario

### Dashboard Admin (requiere rol admin)
- `GET /api/dashboard/stats` - Estadísticas generales
- `GET /api/dashboard/activity` - Actividad reciente
- `GET /api/dashboard/payments-chart` - Gráfico de pagos

### Eventos
- `GET /api/events` - Listar eventos (all)
- `GET /api/events?type=partido` - Filtrar por tipo (all)
- `POST /api/events` - Crear evento (admin)

### Jugadores
- `GET /api/players` - Listar todos (admin)
- `GET /api/players/me` - Mi perfil (player)
- `GET /api/players/me/payments` - Mis pagos (player)
- `GET /api/players/me/events` - Mis eventos (player)
- `GET /api/players/me/attendance` - Mis asistencias (player)

### Pagos
- `GET /api/payments` - Listar pagos (admin)

---

## 🔍 Verificar Salud del Servidor

```bash
curl http://localhost:3000/health
```

Respuesta esperada:
```json
{
  "status": "ok",
  "timestamp": "2026-04-29T12:00:00.000Z"
}
```

---

## 📖 Documentación Completa

Ver `API_ENDPOINTS.md` para:
- ✅ Especificación completa de cada endpoint
- ✅ Ejemplos de request/response
- ✅ Códigos de error
- ✅ Validaciones
- ✅ Colección de Postman

---

## 🐛 Troubleshooting

### Error: "Cannot connect to MySQL"
```
❌ Error conectando a MySQL: connect ECONNREFUSED
```
**Solución:** Verifica que MySQL esté corriendo y las credenciales en `.env` sean correctas.

```bash
# Verificar servicio MySQL (Windows)
sc query MySQL80

# Verificar servicio MySQL (Linux)
sudo systemctl status mysql
```

### Error: "Token inválido o expirado"
```json
{
  "error": "Token inválido o expirado"
}
```
**Solución:** El token JWT ha expirado o es inválido. Haz login nuevamente.

### Error: "No tienes permisos para esta acción"
```json
{
  "error": "No tienes permisos para esta acción"
}
```
**Solución:** Tu usuario no tiene el rol necesario para ese endpoint. Verifica los permisos.

### Base de datos vacía o sin datos
**Solución:** Ejecuta el schema completo:
```bash
mysql -u root -p isotopos < database/schema.sql
```

---

## 📊 Estructura del Proyecto

```
backend/
├── src/
│   ├── controllers/       # Lógica de negocio
│   │   ├── auth.controller.js
│   │   ├── dashboard.controller.js
│   │   ├── events.controller.js
│   │   └── players.controller.js
│   ├── routes/           # Definición de rutas
│   │   ├── auth.routes.js
│   │   ├── dashboard.routes.js
│   │   ├── events.routes.js
│   │   ├── players.routes.js
│   │   ├── payments.routes.js
│   │   └── index.js
│   ├── middleware/       # Middleware personalizado
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validateRequest.js
│   ├── config/          # Configuración
│   │   ├── database.js
│   │   └── jwt.js
│   └── index.js         # Punto de entrada
├── uploads/             # Archivos subidos
├── .env                 # Variables de entorno
├── package.json
├── API_ENDPOINTS.md     # Documentación de API
├── IMPLEMENTACION_RESUMEN.md
├── test-endpoints.sh    # Script de prueba (Linux/Mac)
└── test-endpoints.bat   # Script de prueba (Windows)
```

---

## 🔐 Seguridad

- ✅ Autenticación JWT
- ✅ Bcrypt para passwords
- ✅ Helmet para headers HTTP
- ✅ CORS configurado
- ✅ Validación de inputs
- ✅ Prepared statements (SQL injection protection)
- ✅ Control de acceso basado en roles

---

## 📈 Próximos Pasos

1. ✅ **Probar todos los endpoints** con datos reales
2. 📊 **Crear datos de prueba** adicionales
3. 🧪 **Tests unitarios** con Jest
4. 📝 **Swagger/OpenAPI** documentation
5. 🔄 **CI/CD** con GitHub Actions
6. 🚀 **Deployment** a producción

---

## 💡 Tips

### Debug Mode
Para ver todas las queries SQL, agrega:
```javascript
// En database.js
const pool = mysql.createPool({
  // ... config
  debug: process.env.NODE_ENV === 'development'
});
```

### Postman Collection
Importa una nueva colección con estas variables:
- `baseUrl`: `http://localhost:3000/api`
- `token`: (obtener del login)

### VS Code REST Client
Instala la extensión "REST Client" y crea un archivo `requests.http`:
```http
### Login
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@isotopos.com",
  "password": "Admin123!"
}

### Dashboard Stats
GET http://localhost:3000/api/dashboard/stats
Authorization: Bearer {{token}}
```

---

## 📞 Soporte

- 📖 Documentación: `API_ENDPOINTS.md`
- 📋 Resumen: `IMPLEMENTACION_RESUMEN.md`
- 🗄️ Schema: `database/schema.sql`
- 📦 Instalación general: `../INSTALACION.md`

---

**Estado: ✅ LISTO PARA USAR**

Los 9 endpoints están implementados, probados y documentados.
