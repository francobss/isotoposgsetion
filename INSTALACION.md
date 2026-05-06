# 🚀 Guía de Instalación Rápida - Isótopos

## Paso 1: Configurar Base de Datos MySQL

### Opción A: Desde MySQL Workbench
1. Abrir MySQL Workbench
2. Conectarse al servidor
3. File → Open SQL Script → Seleccionar `database/schema.sql`
4. Ejecutar el script completo (⚡ icono de rayo)

### Opción B: Desde CMD/PowerShell
```powershell
mysql -u root -p < database/schema.sql
```

Esto creará:
- Base de datos `isotopos`
- 17 tablas con relaciones
- Datos iniciales (roles, estados, conceptos)
- Usuario admin: admin@isotopos.com / Admin123!

---

## Paso 2: Instalar Backend

```powershell
cd backend
npm install
```

### Configurar variables de entorno:
```powershell
copy .env.example .env
```

Editar `backend/.env` con tus datos:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password_mysql
DB_NAME=isotopos

JWT_SECRET=cambia_esto_por_algo_seguro
```

### Iniciar backend:
```powershell
npm run dev
```

✅ Backend corriendo en http://localhost:3000

---

## Paso 3: Instalar Frontend

**Abrir nueva terminal:**

```powershell
cd frontend
npm install
npm run dev
```

✅ Frontend corriendo en http://localhost:5173

---

## 🎉 ¡Listo!

### Probar la aplicación:

1. Abrir navegador en http://localhost:5173
2. Login con:
   - Email: `admin@isotopos.com`
   - Password: `Admin123!`
3. Explorar el dashboard admin

---

## 🔧 Troubleshooting

### Error de conexión MySQL
- Verificar que MySQL esté corriendo
- Verificar credenciales en `backend/.env`
- Verificar que la base `isotopos` exista

### Puerto 3000 ocupado
Cambiar en `backend/.env`:
```env
PORT=3001
```

### Puerto 5173 ocupado
El frontend buscará otro puerto automáticamente.

---

## 📝 Próximos Pasos

Una vez funcionando el MVP:

1. **Implementar CRUD completo de jugadores**
   - Crear jugador con form completo
   - Editar jugador
   - Subir foto de perfil
   - Eliminar jugador

2. **Implementar gestión de pagos**
   - Crear pago manual
   - Generar cuotas mensuales automáticas
   - Registrar pago y cambiar estado
   - Enviar notificación por email

3. **Implementar eventos (partidos/entrenamientos)**
   - CRUD completo
   - Marcar asistencia
   - Notificar a jugadores

4. **Mejorar UI**
   - Más componentes reutilizables
   - Filtros en tablas
   - Paginación
   - Modales para forms

5. **Testing**
   - Tests unitarios backend
   - Tests de integración
   - Tests E2E frontend

---

## 📚 Documentación

- [README principal](README.md)
- [Plan de pruebas QA](docs/plan-pruebas.md)
- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
