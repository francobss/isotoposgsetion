# Guía Frontend - Sistema de Asistencia

## 🎨 Estados Visuales

### Valores y su Representación

| Valor | Estado | Icono Sugerido | Color | Descripción |
|-------|--------|---------------|--------|-------------|
| **0** | Sin confirmación | ⚪ | Gris | Jugador no ha confirmado |
| **1** | Confirmó asistir | 🔵 | Azul | Jugador confirmó que va |
| **2** | Asistió | ✅ | Verde | Admin confirmó asistencia |
| **3** | No asistió | ❌ | Rojo | Admin confirmó que no fue |

## 📱 Componentes por Pantalla

### 1. Pantalla del Jugador - Lista de Eventos

**Componente**: `PlayerEvents.jsx` o similar

```jsx
// Ejemplo de como mostrar el estado de asistencia
const getAttendanceStatus = (status) => {
  switch(status) {
    case 0:
      return { icon: '⚪', text: 'Sin confirmar', color: 'gray' };
    case 1:
      return { icon: '🔵', text: 'Confirmaste asistir', color: 'blue' };
    case 2:
      return { icon: '✅', text: 'Asististe', color: 'green' };
    case 3:
      return { icon: '❌', text: 'No asististe', color: 'red' };
    default:
      return { icon: '⚪', text: 'Sin confirmar', color: 'gray' };
  }
};

// Renderizar evento
<EventCard>
  <EventInfo>{event.title}</EventInfo>
  {getAttendanceStatus(event.attendance_status).icon}
  <StatusText color={getAttendanceStatus(event.attendance_status).color}>
    {getAttendanceStatus(event.attendance_status).text}
  </StatusText>
  
  {/* Botón solo visible si no hay confirmación de admin (valores 0 o 1) */}
  {event.attendance_status < 2 && (
    <Button onClick={() => confirmAttendance(event.id, event.attendance_status !== 1)}>
      {event.attendance_status === 1 ? 'Cancelar confirmación' : 'Confirmar asistencia'}
    </Button>
  )}
</EventCard>
```

**API Call - Confirmar Asistencia**
```javascript
const confirmAttendance = async (eventId, willAttend) => {
  try {
    const response = await fetch(`/api/events/${eventId}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ attending: willAttend })
    });
    
    const data = await response.json();
    console.log('Estado actualizado:', data.status); // 0 o 1
    
    // Recargar eventos
    fetchEvents();
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### 2. Pantalla del Admin - Toma de Asistencia

**Componente**: `EventAttendance.jsx`

```jsx
// Lista de jugadores con controles de asistencia
<AttendanceList>
  {players.map(player => (
    <PlayerRow key={player.player_id}>
      <PlayerInfo>
        <Avatar>{player.jersey_number}</Avatar>
        <Name>{player.first_name} {player.last_name}</Name>
      </PlayerInfo>
      
      <StatusBadge status={player.attendance_status}>
        {getStatusLabel(player.attendance_status)}
      </StatusBadge>
      
      <AttendanceControls>
        <Button 
          variant={player.attendance_status === 2 ? 'primary' : 'outline'}
          onClick={() => markAttendance(player.player_id, true)}
        >
          ✅ Asistió
        </Button>
        
        <Button 
          variant={player.attendance_status === 3 ? 'danger' : 'outline'}
          onClick={() => markAttendance(player.player_id, false)}
        >
          ❌ No asistió
        </Button>
        
        {player.attendance_status !== 0 && (
          <Button 
            variant="ghost"
            onClick={() => resetAttendance(player.player_id)}
          >
            🔄 Resetear
          </Button>
        )}
      </AttendanceControls>
    </PlayerRow>
  ))}
</AttendanceList>

// Funciones helper
const getStatusLabel = (status) => {
  const labels = {
    0: 'Sin confirmar',
    1: 'Confirmó asistir',
    2: 'Asistió',
    3: 'No asistió'
  };
  return labels[status] || 'Desconocido';
};
```

**API Calls - Admin**
```javascript
// Marcar asistencia (asistió o no asistió)
const markAttendance = async (playerId, attended) => {
  try {
    const response = await fetch(
      `/api/events/${eventId}/attendance/${playerId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ attended })
      }
    );
    
    const data = await response.json();
    console.log('Asistencia marcada:', data.status); // 2 o 3
    
    // Recargar lista
    fetchAttendance();
  } catch (error) {
    console.error('Error:', error);
  }
};

// Resetear estado (volver a sin confirmación)
const resetAttendance = async (playerId) => {
  try {
    const response = await fetch(
      `/api/events/${eventId}/attendance/${playerId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ attended: null })
      }
    );
    
    const data = await response.json();
    console.log('Estado reseteado:', data.status); // 0
    
    fetchAttendance();
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### 3. Dashboard - Estadísticas

**Componente**: `DashboardStats.jsx`

```jsx
// Obtener estadísticas
const [stats, setStats] = useState({
  attended: 0,      // Asistencias confirmadas (valor 2)
  notAttended: 0,   // No asistencias confirmadas (valor 3)
  confirmed: 0,     // Confirmaciones de jugadores (valor 1)
  totalEvents: 0,
  averagePerEvent: 0,
  attendanceRate: 0
});

useEffect(() => {
  fetch('/api/dashboard/attendance-stats', {
    headers: { 'Authorization': `Bearer ${token}` }
  })
    .then(res => res.json())
    .then(data => setStats(data));
}, []);

// Renderizar estadísticas
<StatsGrid>
  <StatCard>
    <Icon>✅</Icon>
    <Value>{stats.attended}</Value>
    <Label>Asistieron</Label>
  </StatCard>
  
  <StatCard>
    <Icon>❌</Icon>
    <Value>{stats.notAttended}</Value>
    <Label>No asistieron</Label>
  </StatCard>
  
  <StatCard>
    <Icon>🔵</Icon>
    <Value>{stats.confirmed}</Value>
    <Label>Confirmaron</Label>
  </StatCard>
  
  <StatCard>
    <Icon>📊</Icon>
    <Value>{stats.attendanceRate}%</Value>
    <Label>Tasa de asistencia</Label>
  </StatCard>
</StatsGrid>
```

## 🎯 Flujos de Usuario

### Flujo Jugador

1. **Ver eventos futuros**
   - GET `/api/players/me/events`
   - Muestra lista con estado de cada evento

2. **Confirmar asistencia**
   - Click en "Confirmar asistencia"
   - POST `/api/events/{eventId}/attendance` con `{ attending: true }`
   - Estado cambia de 0 → 1
   - Mostrar badge "Confirmaste asistir" 🔵

3. **Cancelar confirmación**
   - Click en "Cancelar confirmación"
   - POST `/api/events/{eventId}/attendance` con `{ attending: false }`
   - Estado cambia de 1 → 0
   - Mostrar "Sin confirmar" ⚪

4. **Ver historial**
   - GET `/api/players/me/attendance`
   - Muestra grid semanal y estadísticas

### Flujo Administrador

1. **Seleccionar evento**
   - Ver lista de eventos
   - Click en "Tomar asistencia"

2. **Ver lista de jugadores**
   - GET `/api/events/{eventId}/attendance`
   - Muestra todos los jugadores activos con su estado

3. **Marcar asistencia**
   - Click en "✅ Asistió"
   - PUT `/api/events/{eventId}/attendance/{playerId}` con `{ attended: true }`
   - Estado cambia a 2
   - Visual feedback verde

4. **Marcar no asistencia**
   - Click en "❌ No asistió"
   - PUT `/api/events/{eventId}/attendance/{playerId}` con `{ attended: false }`
   - Estado cambia a 3
   - Visual feedback rojo

5. **Resetear estado**
   - Click en "🔄 Resetear"
   - PUT `/api/events/{eventId}/attendance/{playerId}` con `{ attended: null }`
   - Estado cambia a 0
   - Visual feedback gris

## 🔒 Permisos

### Rutas y Permisos

| Endpoint | Método | Rol | Descripción |
|----------|--------|-----|-------------|
| `/api/players/me/events` | GET | Jugador | Ver mis eventos |
| `/api/events/:id/attendance` | POST | Jugador | Confirmar mi asistencia |
| `/api/events/:id/attendance` | GET | Admin | Ver lista completa |
| `/api/events/:id/attendance/:playerId` | PUT | Admin | Confirmar asistencia de jugador |

## 🎨 Ejemplos de CSS

```css
/* Estados de asistencia */
.attendance-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
}

.attendance-badge.status-0 {
  background: #f3f4f6;
  color: #6b7280;
}

.attendance-badge.status-1 {
  background: #dbeafe;
  color: #1e40af;
}

.attendance-badge.status-2 {
  background: #d1fae5;
  color: #065f46;
}

.attendance-badge.status-3 {
  background: #fee2e2;
  color: #991b1b;
}

/* Botones de control de asistencia */
.attendance-btn {
  padding: 8px 16px;
  border: 2px solid;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.attendance-btn.attended {
  background: #10b981;
  border-color: #10b981;
  color: white;
}

.attendance-btn.not-attended {
  background: #ef4444;
  border-color: #ef4444;
  color: white;
}

.attendance-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
```

## ⚠️ Validaciones Frontend

```javascript
// Validar que jugador solo pueda confirmar eventos futuros
const canConfirmAttendance = (event) => {
  const eventDate = new Date(event.event_date);
  const now = new Date();
  
  // Solo si no hay confirmación de admin y es futuro
  return event.attendance_status < 2 && eventDate > now;
};

// Validar que admin pueda marcar asistencia en eventos pasados/actuales
const canMarkAttendance = (event) => {
  const eventDate = new Date(event.event_date);
  const now = new Date();
  
  // Solo eventos del día o anteriores
  return eventDate <= now;
};

// Mostrar advertencia si jugador confirmó pero no asistió
const showWarning = (player) => {
  if (player.attendance_status === 1) {
    // Jugador confirmó pero aún no se marcó asistencia real
    return (
      <Warning>
        Este jugador confirmó asistir. No olvides marcar su asistencia real.
      </Warning>
    );
  }
};
```

## 📊 Ejemplos de UI

### Card de Evento (Jugador)
```
┌─────────────────────────────────────┐
│ 🏀 Partido vs Tigres                │
│ 📅 15 May 2026 - 18:00             │
│ 📍 Cancha Central                   │
├─────────────────────────────────────┤
│ Estado: 🔵 Confirmaste asistir      │
│                                     │
│ [Cancelar confirmación]             │
└─────────────────────────────────────┘
```

### Lista de Asistencia (Admin)
```
┌──────────────────────────────────────────────────────────┐
│ Tomar Asistencia - Partido vs Tigres                    │
├──────────────────────────────────────────────────────────┤
│ #10 Juan Pérez          🔵 Confirmó asistir              │
│                         [✅ Asistió] [❌ No asistió]      │
├──────────────────────────────────────────────────────────┤
│ #7  María García        ⚪ Sin confirmar                  │
│                         [✅ Asistió] [❌ No asistió]      │
├──────────────────────────────────────────────────────────┤
│ #23 Carlos López        ✅ Asistió                        │
│                         [🔄 Resetear]                    │
└──────────────────────────────────────────────────────────┘
```

## 🚀 Próximos Pasos

1. Actualizar componentes existentes con los nuevos valores
2. Agregar badges de estado visual
3. Implementar validaciones de fechas
4. Agregar confirmaciones antes de cambiar estados
5. Implementar notificaciones/toasts para feedback
6. Considerar agregar filtros por estado en listas

---

**Version**: 2.0  
**Fecha**: Mayo 2026
