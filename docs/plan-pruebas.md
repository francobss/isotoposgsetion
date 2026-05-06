# Plan de Pruebas QA - Isótopos

## 1. Pruebas de Autenticación

### Login
- [ ] Login exitoso con credenciales válidas (admin)
- [ ] Login exitoso con credenciales válidas (player)
- [ ] Login fallido con email incorrecto
- [ ] Login fallido con password incorrecta
- [ ] Login fallido con usuario inactivo
- [ ] Validación de formato de email
- [ ] Redirección correcta según rol después del login
- [ ] Token JWT generado correctamente
- [ ] Token persiste en localStorage

### Sesión
- [ ] Usuario autenticado puede acceder a rutas protegidas
- [ ] Usuario no autenticado es redirigido a login
- [ ] Logout limpia token y redirige a login
- [ ] Token expirado redirige a login

## 2. Pruebas de Roles y Permisos

### Super Admin
- [ ] Puede acceder a todas las rutas admin
- [ ] Puede ver dashboard admin
- [ ] Puede gestionar jugadores
- [ ] Puede gestionar pagos
- [ ] Puede ver auditoría

### Admin
- [ ] Puede acceder a rutas admin
- [ ] Puede ver dashboard admin
- [ ] Puede gestionar jugadores
- [ ] Puede gestionar pagos
- [ ] No puede crear otros admins (solo super admin)

### Player
- [ ] Solo puede acceder a rutas de jugador
- [ ] No puede acceder a rutas admin
- [ ] Puede ver su perfil
- [ ] Puede ver sus pagos
- [ ] No puede ver otros jugadores

## 3. Pruebas de Dashboard

### Dashboard Admin
- [ ] Muestra total de jugadores correctamente
- [ ] Muestra jugadores al día correctamente
- [ ] Muestra ingresos del mes correctamente
- [ ] Actualiza estadísticas en tiempo real
- [ ] Maneja errores de carga

### Dashboard Player
- [ ] Muestra información personal del jugador
- [ ] Muestra estado de pagos
- [ ] Muestra próximos eventos
- [ ] Muestra notificaciones

## 4. Pruebas de Jugadores (CRUD)

### Listar
- [ ] Muestra lista completa de jugadores
- [ ] Muestra estado con color correcto
- [ ] Muestra información completa
- [ ] Maneja lista vacía

### Crear
- [ ] Crea jugador con datos válidos
- [ ] Valida campos obligatorios
- [ ] Valida formato de email único
- [ ] Valida DNI único
- [ ] Crea usuario asociado automáticamente
- [ ] Registra acción en auditoría

### Editar
- [ ] Actualiza datos del jugador
- [ ] Valida campos al editar
- [ ] No permite duplicar email/DNI
- [ ] Registra cambios en auditoría

### Eliminar
- [ ] Elimina jugador correctamente
- [ ] Elimina usuario asociado (CASCADE)
- [ ] Confirma antes de eliminar
- [ ] Registra eliminación en auditoría

## 5. Pruebas de Pagos

### Listar
- [ ] Muestra lista de pagos
- [ ] Filtra por jugador
- [ ] Filtra por estado
- [ ] Filtra por fecha

### Crear
- [ ] Crea pago con datos válidos
- [ ] Valida monto positivo
- [ ] Calcula estado automáticamente
- [ ] Envía notificación al jugador
- [ ] Registra en auditoría

### Editar
- [ ] Actualiza datos del pago
- [ ] Recalcula estado si cambia monto
- [ ] Notifica cambios

### Estados
- [ ] Marca pago como pagado
- [ ] Marca pago como vencido
- [ ] Calcula pagos parciales
- [ ] Actualiza estado del jugador según pagos

## 6. Pruebas de Gastos

### CRUD básico
- [ ] Crea gasto con datos válidos
- [ ] Lista gastos con filtros
- [ ] Edita gasto existente
- [ ] Elimina gasto
- [ ] Adjunta comprobante (archivo)

### Reportes
- [ ] Calcula total de gastos del mes
- [ ] Agrupa por categoría
- [ ] Exporta reporte

## 7. Pruebas de Eventos

### Partidos
- [ ] Crea partido con rival y fecha
- [ ] Edita partido existente
- [ ] Cancela partido
- [ ] Registra resultado
- [ ] Notifica a jugadores

### Entrenamientos
- [ ] Crea entrenamiento
- [ ] Define ubicación
- [ ] Marca asistencia
- [ ] Notifica a jugadores

## 8. Pruebas de Auditoría

### Registro
- [ ] Registra login de usuarios
- [ ] Registra creación de jugadores
- [ ] Registra edición de datos
- [ ] Registra eliminaciones
- [ ] Guarda valores antiguos y nuevos (JSON)

### Consulta
- [ ] Filtra logs por usuario
- [ ] Filtra logs por acción
- [ ] Filtra logs por fecha
- [ ] Muestra detalles completos

## 9. Pruebas de Notificaciones

### Creación
- [ ] Crea notificación al registrar pago
- [ ] Crea notificación de eventos
- [ ] Crea notificación de avisos

### Envío Email
- [ ] Envía email de pago registrado
- [ ] Envía email de evento programado
- [ ] Envía email de aviso urgente

### Estado
- [ ] Marca notificación como leída
- [ ] Muestra badge de no leídas

## 10. Pruebas de Seguridad

### Inyección SQL
- [ ] No permite SQL injection en inputs
- [ ] Usa parámetros preparados

### XSS
- [ ] Escapa caracteres especiales en output
- [ ] No ejecuta scripts en inputs

### CSRF
- [ ] Valida origin de requests
- [ ] Requiere token en operaciones críticas

### Validaciones
- [ ] Valida tipos de datos en backend
- [ ] Valida longitud de strings
- [ ] Valida rangos de números
- [ ] Sanitiza inputs

## 11. Pruebas de Performance

### Backend
- [ ] Responde en < 200ms endpoints simples
- [ ] Responde en < 500ms endpoints complejos
- [ ] Maneja 100 requests concurrentes

### Frontend
- [ ] Carga página en < 2s
- [ ] Renderiza listas grandes sin lag
- [ ] Optimiza imágenes

### Base de Datos
- [ ] Índices en campos de búsqueda
- [ ] Queries optimizadas
- [ ] Sin N+1 queries

## 12. Pruebas de UI/UX

### Responsive
- [ ] Funciona en desktop (1920x1080)
- [ ] Funciona en laptop (1366x768)
- [ ] Funciona en tablet (768x1024)
- [ ] Funciona en mobile (375x667)

### Accesibilidad
- [ ] Navegación por teclado
- [ ] Labels en inputs
- [ ] Contraste de colores adecuado
- [ ] Textos alternativos en imágenes

### UX
- [ ] Mensajes de error claros
- [ ] Confirmación de acciones destructivas
- [ ] Loading states visibles
- [ ] Feedback de acciones exitosas

## 13. Casos Borde

### Datos
- [ ] Maneja campos vacíos/null
- [ ] Maneja strings muy largos
- [ ] Maneja números negativos
- [ ] Maneja fechas inválidas
- [ ] Maneja caracteres especiales

### Lógica
- [ ] Jugador con 0 pagos
- [ ] Mes sin ingresos
- [ ] Evento sin ubicación
- [ ] Usuario sin rol asignado

## 14. Pruebas de Regresión

Después de cada cambio mayor:
- [ ] Re-testear login
- [ ] Re-testear roles
- [ ] Re-testear CRUD principal
- [ ] Re-testear auditoría

## Herramientas Recomendadas

- **Backend**: Postman, Jest, Supertest
- **Frontend**: React Testing Library, Cypress
- **Base de Datos**: MySQL Workbench
- **Manual**: Checklist en Excel/Notion

## Criterios de Aceptación

✅ **Mínimo para MVP:**
- Login funcional
- Roles implementados
- CRUD jugadores completo
- Pagos básico
- Dashboard con datos reales

✅ **Para Producción:**
- Todas las pruebas críticas pasadas
- Sin errores de seguridad
- Performance aceptable
- Responsive completo
