import { useState, useEffect } from 'react'
import { Calendar, MapPin, Users, Plus, Trophy, Dumbbell, AlertCircle, ExternalLink, Trash2 } from 'lucide-react'
import api from '../utils/api'
import { useAuthStore } from '../utils/authStore'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import Loading from '../components/Loading'
import Modal from '../components/Modal'
import '../styles/Events.css'

const FORM_INITIAL = {
  title: '', event_type: 'partido', event_date: '',
  event_time: '', location: '', opponent: '', notes: '',
  repeat: false, repeat_until: '',
}

const isMatch = (type) => ['partido', 'amistoso', 'torneo'].includes(type)
const isURL   = (str)  => typeof str === 'string' && (str.startsWith('http://') || str.startsWith('https://'))

export default function Events() {
  const user = useAuthStore(state => state.user)
  const [events, setEvents]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)
  const [activeTab, setActiveTab] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm]           = useState(FORM_INITIAL)
  const [formError, setFormError] = useState(null)
  const [saving, setSaving]       = useState(false)

  // Modal de detalle
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedEvent, setSelectedEvent]     = useState(null)
  const [deleting, setDeleting]               = useState(false)

  useEffect(() => { fetchEvents() }, [])

  const fetchEvents = async () => {
    try {
      setLoading(true); setError(null)
      const response = await api.get('/events')
      setEvents(response.data)
    } catch (err) {
      console.error('Error fetching events:', err)
      if (err.response?.status === 404) setEvents(getMockEvents())
      else setError('Error al cargar eventos')
    } finally { setLoading(false) }
  }

  const getMockEvents = () => [
    { event_id: 1, event_type: 'partido',       title: 'vs Átomos FC',         event_date: '2026-05-03', event_time: '16:00:00', location: 'Estadio Springfield', opponent: 'Átomos FC',        notes: 'Partido de liga' },
    { event_id: 2, event_type: 'entrenamiento', title: 'Entrenamiento Táctico', event_date: '2026-05-01', event_time: '18:00:00', location: 'Cancha Municipal',    opponent: null,               notes: 'Trabajo en defensa zonal' },
    { event_id: 3, event_type: 'partido',       title: 'vs Neutrones United',   event_date: '2026-05-10', event_time: '18:30:00', location: 'Estadio Olímpico',   opponent: 'Neutrones United', notes: 'Semifinal Copa Regional' },
    { event_id: 4, event_type: 'amistoso',      title: 'vs Electrones FC',      event_date: '2026-05-17', event_time: '15:00:00', location: 'Estadio Springfield', opponent: 'Electrones FC',    notes: 'Partido amistoso' },
  ]

  const handleCreate = async (e) => {
    e.preventDefault(); setFormError(null); setSaving(true)
    try {
      const payload = {
        event_type: form.event_type,
        title:      form.title,
        event_date: form.event_date,
        event_time: form.event_time,
        location:   form.location,
        ...(isMatch(form.event_type) && form.opponent ? { opponent: form.opponent } : {}),
        ...(form.notes ? { notes: form.notes } : {}),
        ...(form.event_type === 'entrenamiento' && form.repeat && form.repeat_until
          ? { repeat_weekly_until: form.repeat_until } : {}),
      }
      const response = await api.post('/events', payload)
      if (response.data.events) {
        setEvents(prev => [...response.data.events, ...prev])
      } else {
        setEvents(prev => [response.data, ...prev])
      }
      setShowModal(false); setForm(FORM_INITIAL)
    } catch (err) {
      setFormError(err.response?.data?.error || err.response?.data?.message || 'Error al crear el evento')
    } finally { setSaving(false) }
  }

  const handleCloseModal = () => {
    if (saving) return
    setShowModal(false); setForm(FORM_INITIAL); setFormError(null)
  }

  const openDetail = (event) => {
    setSelectedEvent(event)
    setShowDetailModal(true)
  }

  const handleDelete = async (eventId) => {
    if (!confirm('¿Estás seguro de eliminar este evento? Esta acción no se puede deshacer.')) {
      return
    }

    try {
      setDeleting(true)
      await api.delete(`/events/${eventId}`)
      setEvents(prev => prev.filter(e => e.event_id !== eventId))
      setShowDetailModal(false)
      setSelectedEvent(null)
    } catch (err) {
      console.error('Error eliminando evento:', err)
      alert(err.response?.data?.error || 'Error al eliminar el evento')
    } finally {
      setDeleting(false)
    }
  }

  const filteredEvents = events.filter(event => {
    if (activeTab === 'all')       return true
    if (activeTab === 'matches')   return isMatch(event.event_type)
    if (activeTab === 'trainings') return event.event_type === 'entrenamiento'
    return true
  })

  const matchCount    = events.filter(e => isMatch(e.event_type)).length
  const trainingCount = events.filter(e => e.event_type === 'entrenamiento').length

  // Normaliza fecha: acepta string 'YYYY-MM-DD' o Date object (mysql2 sin dateStrings)
  const formatDate = (d, style = 'short') => {
    if (!d) return 'Sin fecha'
    const s = typeof d === 'string' ? d.slice(0, 10)
            : d instanceof Date    ? d.toISOString().slice(0, 10)
            : String(d).slice(0, 10)
    const opts = style === 'long'
      ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
      : { weekday: 'short', day: 'numeric', month: 'short' }
    return new Date(s + 'T12:00:00').toLocaleDateString('es-ES', opts)
  }
  const formatTime = (t) => t ? String(t).slice(0, 5) : ''

  const getLabel = (type) =>
    ({ partido: 'Partido', entrenamiento: 'Entrenamiento', amistoso: 'Amistoso', torneo: 'Torneo' }[type] || type)

  const today   = new Date().toISOString().split('T')[0]
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin'

  if (loading) return <Layout><Loading message="Cargando eventos..." /></Layout>

  return (
    <Layout>
      <div className="events-page">
        <div className="events-header">
          <div>
            <h1>Eventos</h1>
            <p className="text-muted">Gestiona partidos y entrenamientos del equipo</p>
          </div>
          {isAdmin && (
            <Button variant="primary" icon={<Plus size={18} />} onClick={() => setShowModal(true)}>
              Crear Evento
            </Button>
          )}
        </div>

        <div className="events-tabs">
          <button className={`tab ${activeTab === 'all' ? 'tab-active' : ''}`} onClick={() => setActiveTab('all')}>
            Todos ({events.length})
          </button>
          <button className={`tab ${activeTab === 'matches' ? 'tab-active' : ''}`} onClick={() => setActiveTab('matches')}>
            <Trophy size={16} /> Partidos ({matchCount})
          </button>
          <button className={`tab ${activeTab === 'trainings' ? 'tab-active' : ''}`} onClick={() => setActiveTab('trainings')}>
            <Dumbbell size={16} /> Entrenamientos ({trainingCount})
          </button>
        </div>

        {error && (
          <div className="error-state">
            <div className="error-state-title">Error</div>
            <div className="error-state-message">{error}</div>
            <Button onClick={fetchEvents} variant="outline" size="sm">Reintentar</Button>
          </div>
        )}

        {filteredEvents.length > 0 && (
          <div className="events-grid">
            {filteredEvents.map(event => (
              <Card key={event.event_id} className="event-card">
                <div className="event-card-header">
                  <Badge variant={isMatch(event.event_type) ? 'burgundy' : 'info'} size="sm">
                    {getLabel(event.event_type)}
                  </Badge>
                  <div className="event-icon">
                    {isMatch(event.event_type) ? <Trophy size={20} /> : <Dumbbell size={20} />}
                  </div>
                </div>
                <h3 className="event-title">{event.title}</h3>
                {event.notes && <p className="event-description">{event.notes}</p>}
                <div className="event-details">
                  <div className="event-detail">
                    <Calendar size={16} />
                    <span>{formatDate(event.event_date)} • {formatTime(event.event_time)} hs</span>
                  </div>
                  <div className="event-detail">
                    <MapPin size={16} />
                    {isURL(event.location) ? (
                      <a href={event.location} target="_blank" rel="noopener noreferrer" className="event-maps-link">
                        <ExternalLink size={13} />
                        Google Maps
                      </a>
                    ) : (
                      <span>{event.location}</span>
                    )}
                  </div>
                  {event.opponent && (
                    <div className="event-detail">
                      <Users size={16} />
                      <span>vs {event.opponent}</span>
                    </div>
                  )}
                </div>
                <div className="event-actions">
                  <Button variant="outline" size="sm" fullWidth onClick={() => openDetail(event)}>
                    Ver Detalle
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {filteredEvents.length === 0 && !error && (
          <div className="empty-state">
            <Calendar size={48} />
            <h3>No hay eventos</h3>
            <p>
              {activeTab === 'matches' ? 'No hay partidos programados'
                : activeTab === 'trainings' ? 'No hay entrenamientos programados'
                : 'Crea el primer evento del equipo'}
            </p>
            {isAdmin && activeTab === 'all' && (
              <Button variant="primary" icon={<Plus size={18} />} onClick={() => setShowModal(true)}>
                Crear Evento
              </Button>
            )}
          </div>
        )}
      </div>

      {/* â”€â”€ Modal de detalle â”€â”€ */}
      <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} title="Detalle del Evento">
        {selectedEvent && (
          <div className="edm">
            <div className="edm-badge-row">
              <Badge variant={isMatch(selectedEvent.event_type) ? 'burgundy' : 'info'}>
                {getLabel(selectedEvent.event_type)}
              </Badge>
            </div>
            <h2 className="edm-title">{selectedEvent.title}</h2>
            <div className="edm-rows">

              <div className="edm-row">
                <Calendar size={18} />
                <div>
                  <span className="edm-label">Fecha y hora</span>
                  <span className="edm-value">
                    {formatDate(selectedEvent.event_date, 'long')} — {formatTime(selectedEvent.event_time)} hs
                  </span>
                </div>
              </div>

              <div className="edm-row">
                <MapPin size={18} />
                <div>
                  <span className="edm-label">Ubicación</span>
                  {isURL(selectedEvent.location) ? (
                    <a
                      href={selectedEvent.location}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="edm-maps-btn"
                    >
                      <ExternalLink size={15} /> Abrir en Google Maps
                    </a>
                  ) : (
                    <span className="edm-value">{selectedEvent.location || 'Sin especificar'}</span>
                  )}
                </div>
              </div>

              {selectedEvent.opponent && (
                <div className="edm-row">
                  <Users size={18} />
                  <div>
                    <span className="edm-label">Rival</span>
                    <span className="edm-value">{selectedEvent.opponent}</span>
                  </div>
                </div>
              )}

              {selectedEvent.notes && (
                <div className="edm-row">
                  <AlertCircle size={18} />
                  <div>
                    <span className="edm-label">Notas</span>
                    <span className="edm-value">{selectedEvent.notes}</span>
                  </div>
                </div>
              )}

            </div>

            {/* Botón eliminar - solo para admins */}
            {isAdmin && (
              <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--gray-200)' }}>
                <Button
                  variant="outline"
                  onClick={() => handleDelete(selectedEvent.event_id)}
                  disabled={deleting}
                  icon={<Trash2 size={16} />}
                  style={{ 
                    width: '100%',
                    color: 'var(--error)',
                    borderColor: 'var(--error)',
                    opacity: deleting ? 0.6 : 1
                  }}
                >
                  {deleting ? 'Eliminando...' : 'Eliminar Evento'}
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* â”€â”€ Modal crear evento â”€â”€ */}
      <Modal isOpen={showModal} onClose={handleCloseModal} title="Crear Evento">
        <form className="event-form" onSubmit={handleCreate}>
          {formError && (
            <div className="form-error"><AlertCircle size={16} /><span>{formError}</span></div>
          )}
          <div className="form-group">
            <label className="form-label" htmlFor="ev-title">Título *</label>
            <input id="ev-title" className="form-input" type="text" placeholder="Ej. vs Átomos FC"
              value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ev-type">Tipo *</label>
            <select id="ev-type" className="form-select" value={form.event_type}
              onChange={e => setForm(f => ({ ...f, event_type: e.target.value, opponent: '', repeat: false, repeat_until: '' }))} required>
              <option value="partido">Partido</option>
              <option value="entrenamiento">Entrenamiento</option>
              <option value="amistoso">Amistoso</option>
              <option value="torneo">Torneo</option>
            </select>
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label" htmlFor="ev-date">Fecha *</label>
              <input id="ev-date" className="form-input" type="date" min={today}
                value={form.event_date} onChange={e => setForm(f => ({ ...f, event_date: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="ev-time">Hora *</label>
              <input id="ev-time" className="form-input" type="time"
                value={form.event_time} onChange={e => setForm(f => ({ ...f, event_time: e.target.value }))} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ev-location">Lugar *</label>
            <input id="ev-location" className="form-input" type="text"
              placeholder="Nombre del lugar o enlace de Google Maps"
              value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} required />
          </div>
          {isMatch(form.event_type) && (
            <div className="form-group">
              <label className="form-label" htmlFor="ev-opponent">Rival</label>
              <input id="ev-opponent" className="form-input" type="text" placeholder="Nombre del equipo rival"
                value={form.opponent} onChange={e => setForm(f => ({ ...f, opponent: e.target.value }))} />
            </div>
          )}
          <div className="form-group">
            <label className="form-label" htmlFor="ev-notes">Notas</label>
            <textarea id="ev-notes" className="form-textarea" rows={3} placeholder="Información adicional (opcional)"
              value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>

          {/* Repetición semanal — solo para entrenamientos */}
          {form.event_type === 'entrenamiento' && (
            <div className="form-group">
              <label className="form-label-check">
                <input
                  type="checkbox"
                  checked={form.repeat}
                  onChange={e => setForm(f => ({ ...f, repeat: e.target.checked, repeat_until: '' }))}
                />
                <span>Repetir semanalmente</span>
              </label>
              {form.repeat && (
                <div style={{ marginTop: '0.5rem' }}>
                  <label className="form-label">Repetir hasta *</label>
                  <input
                    className="form-input"
                    type="date"
                    min={form.event_date || today}
                    value={form.repeat_until}
                    onChange={e => setForm(f => ({ ...f, repeat_until: e.target.value }))}
                    required
                  />
                </div>
              )}
            </div>
          )}

          <div className="form-actions">
            <Button type="button" variant="outline" onClick={handleCloseModal} disabled={saving}>Cancelar</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Crear Evento'}
            </Button>
          </div>
        </form>
      </Modal>
    </Layout>
  )
}
