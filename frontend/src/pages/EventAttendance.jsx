import { useState, useEffect } from 'react'
import { Calendar, Users, CheckCircle, XCircle, Clock } from 'lucide-react'
import api from '../utils/api'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Badge from '../components/Badge'
import Loading from '../components/Loading'
import '../styles/Events.css'

export default function EventAttendance() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [loadingAttendance, setLoadingAttendance] = useState(false)

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      setLoading(true)
      const response = await api.get('/events')
      // Filtrar solo eventos pasados y futuros cercanos (últimos 30 días y próximos)
      const today = new Date()
      const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
      
      const filtered = response.data.filter(e => {
        if (!e.event_date) return false
        const eventDate = new Date(e.event_date + 'T12:00:00')
        return eventDate >= thirtyDaysAgo
      })
      
      setEvents(filtered)
      setError(null)
    } catch (err) {
      console.error('Error fetching events:', err)
      setError('Error al cargar eventos')
    } finally {
      setLoading(false)
    }
  }

  const fetchAttendance = async (eventId) => {
    try {
      setLoadingAttendance(true)
      const response = await api.get(`/events/${eventId}/attendance`)
      setAttendance(response.data)
    } catch (err) {
      console.error('Error fetching attendance:', err)
      setAttendance([])
    } finally {
      setLoadingAttendance(false)
    }
  }

  const handleSelectEvent = (event) => {
    setSelectedEvent(event)
    fetchAttendance(event.event_id)
  }

  const handleMarkAttendance = async (playerId, attended) => {
    if (!selectedEvent) return
    
    try {
      await api.put(`/events/${selectedEvent.event_id}/attendance/${playerId}`, {
        attended
      })
      
      // Recargar asistencias
      fetchAttendance(selectedEvent.event_id)
    } catch (err) {
      console.error('Error updating attendance:', err)
      alert('Error al actualizar asistencia')
    }
  }

  const formatDate = (d) => {
    if (!d) return 'Sin fecha'
    return new Date(d + 'T12:00:00').toLocaleDateString('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatTime = (t) => t ? String(t).slice(0, 5) : '--:--'

  const getEventTypeLabel = (type) => {
    const labels = {
      partido: 'Partido',
      entrenamiento: 'Entrenamiento',
      amistoso: 'Amistoso',
      torneo: 'Torneo'
    }
    return labels[type] || type
  }

  const getEventTypeVariant = (type) => {
    if (type === 'partido') return 'burgundy'
    if (type === 'entrenamiento') return 'info'
    return 'warning'
  }

  const getAttendanceStats = () => {
    // 2 = Admin confirma que ASISTIÓ
    // 3 = Admin confirma que NO asistió
    // -1 = Jugador confirmó que NO asistirá (no contabilizar como pendiente)
    const attended = attendance.filter(a => a.attendance_status === 2).length
    const absent = attendance.filter(a => a.attendance_status === 3).length
    const declined = attendance.filter(a => a.attendance_status === -1).length
    const pending = attendance.filter(a => !a.attendance_status || a.attendance_status === 0 || a.attendance_status === 1).length
    return { attended, absent, declined, pending, total: attendance.length }
  }

  if (loading) return <Layout><Loading message="Cargando eventos..." /></Layout>

  const stats = attendance.length > 0 ? getAttendanceStats() : null

  return (
    <Layout>
      <div className="events-page">
        <div className="events-header">
          <div>
            <h1 className="events-title">Gestión de Asistencias</h1>
            <p className="events-subtitle">Registro de asistencias a eventos</p>
          </div>
        </div>

        {error && (
          <div className="error-message" style={{ 
            padding: '1rem', 
            background: 'var(--error-light)', 
            border: '1px solid var(--error)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--error)',
            marginBottom: '1.5rem'
          }}>
            {error}
          </div>
        )}

        <div className="events-grid">
          {/* Lista de eventos */}
          <Card title="Eventos Recientes">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {events.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '2rem 0' }}>
                  No hay eventos registrados
                </p>
              ) : (
                events.map(event => (
                  <div
                    key={event.event_id}
                    onClick={() => handleSelectEvent(event)}
                    style={{
                      padding: '1rem',
                      border: selectedEvent?.event_id === event.event_id 
                        ? '2px solid var(--burgundy)' 
                        : '1px solid var(--gray-200)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      backgroundColor: selectedEvent?.event_id === event.event_id 
                        ? 'var(--burgundy-lightest)' 
                        : 'transparent'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Badge variant={getEventTypeVariant(event.event_type)} size="sm">
                        {getEventTypeLabel(event.event_type)}
                      </Badge>
                      <h3 style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-900)' }}>
                        {event.title}
                      </h3>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--gray-600)' }}>
                      <Calendar size={14} />
                      <span>{formatDate(event.event_date)} • {formatTime(event.event_time)} hs</span>
                    </div>
                    {event.location && (
                      <div style={{ fontSize: '0.8125rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>
                        📍 {event.location}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Panel de asistencia */}
          {selectedEvent && (
            <Card 
              title={
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700 }}>
                    Asistencia: {selectedEvent.title}
                  </h2>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8125rem', color: 'var(--gray-600)' }}>
                    {formatDate(selectedEvent.event_date)} • {formatTime(selectedEvent.event_time)} hs
                  </p>
                </div>
              }
            >
              {loadingAttendance ? (
                <div style={{ padding: '2rem', textAlign: 'center' }}>
                  <Loading message="Cargando asistencias..." />
                </div>
              ) : attendance.length === 0 ? (
                <div style={{ 
                  padding: '3rem 2rem', 
                  textAlign: 'center',
                  color: 'var(--gray-400)',
                  fontSize: '0.875rem'
                }}>
                  <Users size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                  <p>No hay jugadores activos en el sistema</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {attendance.map(att => {
                    // Estados de asistencia:
                    // 0 = Sin confirmar
                    // 1 = Jugador confirma SÍ
                    // -1 = Jugador confirma NO (el admin NO puede cambiar esto)
                    // 2 = Admin confirma que ASISTIÓ
                    // 3 = Admin confirma que NO asistió
                    const attended = att.attendance_status === 2
                    const absent = att.attendance_status === 3
                    const playerDeclinedAttendance = att.attendance_status === -1
                    const pending = !att.attendance_status || att.attendance_status === 0 || att.attendance_status === 1
                    
                    let bgColor = 'var(--gray-50)'
                    let borderColor = 'var(--gray-200)'
                    let statusText = 'Sin confirmar'
                    let statusColor = 'var(--gray-600)'
                    
                    if (attended) {
                      bgColor = 'var(--success-light)'
                      borderColor = 'var(--success)'
                      statusText = '✓ Asistió'
                      statusColor = 'var(--success)'
                    } else if (absent) {
                      bgColor = '#ffebee'
                      borderColor = 'var(--error)'
                      statusText = '✗ No asistió'
                      statusColor = 'var(--error)'
                    } else if (playerDeclinedAttendance) {
                      bgColor = '#fff3e0'
                      borderColor = '#ff9800'
                      statusText = '⚠️ Jugador confirmó que no asistirá'
                      statusColor = '#f57c00'
                    }

                    return (
                      <div
                        key={att.player_id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.75rem',
                          background: bgColor,
                          border: `1px solid ${borderColor}`,
                          borderRadius: 'var(--radius-md)',
                          transition: 'all 0.2s'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: 'var(--burgundy)',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.875rem'
                          }}>
                            #{att.jersey_number || '?'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-900)' }}>
                              {att.first_name} {att.last_name}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: statusColor, fontWeight: 600 }}>
                              {statusText}
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleMarkAttendance(att.player_id, true)}
                            disabled={attended || playerDeclinedAttendance}
                            style={{
                              padding: '0.5rem 0.875rem',
                              border: attended ? '2px solid var(--success)' : '1px solid var(--gray-300)',
                              borderRadius: 'var(--radius-md)',
                              cursor: (attended || playerDeclinedAttendance) ? 'not-allowed' : 'pointer',
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.375rem',
                              transition: 'all 0.2s',
                              backgroundColor: attended ? 'var(--success)' : 'white',
                              color: attended ? 'white' : 'var(--success)',
                              opacity: (attended || playerDeclinedAttendance) ? (attended ? 1 : 0.4) : 0.8
                            }}
                          >
                            <CheckCircle size={14} />
                            Asistió
                          </button>
                          <button
                            onClick={() => handleMarkAttendance(att.player_id, false)}
                            disabled={absent || playerDeclinedAttendance}
                            style={{
                              padding: '0.5rem 0.875rem',
                              border: absent ? '2px solid var(--error)' : '1px solid var(--gray-300)',
                              borderRadius: 'var(--radius-md)',
                              cursor: (absent || playerDeclinedAttendance) ? 'not-allowed' : 'pointer',
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.375rem',
                              transition: 'all 0.2s',
                              backgroundColor: absent ? 'var(--error)' : 'white',
                              color: absent ? 'white' : 'var(--error)',
                              opacity: (absent || playerDeclinedAttendance) ? (absent ? 1 : 0.4) : 0.8
                            }}
                          >
                            <XCircle size={14} />
                            No asistió
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {stats && (
                <div style={{ 
                  marginTop: '1.5rem', 
                  paddingTop: '1rem', 
                  borderTop: '1px solid var(--gray-200)',
                  display: 'flex',
                  gap: '1.5rem',
                  fontSize: '0.875rem',
                  flexWrap: 'wrap'
                }}>
                  <div>
                    <span style={{ color: 'var(--gray-600)' }}>Asistieron: </span>
                    <span style={{ fontWeight: 700, color: 'var(--success)' }}>
                      {stats.attended}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--gray-600)' }}>No asistieron: </span>
                    <span style={{ fontWeight: 700, color: 'var(--error)' }}>
                      {stats.absent}
                    </span>
                  </div>
                  {stats.declined > 0 && (
                    <div>
                      <span style={{ color: 'var(--gray-600)' }}>Confirmaron ausencia: </span>
                      <span style={{ fontWeight: 700, color: '#f57c00' }}>
                        {stats.declined}
                      </span>
                    </div>
                  )}
                  <div>
                    <span style={{ color: 'var(--gray-600)' }}>Pendientes: </span>
                    <span style={{ fontWeight: 700, color: 'var(--warning)' }}>
                      {stats.pending}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--gray-600)' }}>Total: </span>
                    <span style={{ fontWeight: 700, color: 'var(--gray-900)' }}>
                      {stats.total}
                    </span>
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </Layout>
  )
}
