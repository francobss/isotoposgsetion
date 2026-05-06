import { useState, useEffect } from 'react'
import { useAuthStore } from '../utils/authStore'
import {
  DollarSign, Calendar, CheckCircle, Clock,
  AlertTriangle, TrendingUp, Shield
} from 'lucide-react'
import api from '../utils/api'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Badge from '../components/Badge'
import Avatar from '../components/Avatar'
import Loading from '../components/Loading'
import '../styles/DashboardPlayer.css'

const MESES = [
  '', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

const formatCurrency = (v) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency', currency: 'ARS', minimumFractionDigits: 0
  }).format(v || 0)

export default function DashboardPlayer() {
  const user = useAuthStore(state => state.user)

  const [profile, setProfile]   = useState(null)
  const [payData, setPayData]   = useState(null)   // { monthly_fee, payments[] }
  const [events, setEvents]     = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      setError(null)
      const [profileRes, paymentsRes, eventsRes] = await Promise.allSettled([
        api.get('/players/me'),
        api.get('/players/me/payments'),
        api.get('/players/me/events'),
      ])
      if (profileRes.status === 'fulfilled') {
        setProfile(profileRes.value.data)
      } else {
        setError(profileRes.reason?.response?.data?.error || 'Error al cargar tu perfil')
      }
      if (paymentsRes.status === 'fulfilled') setPayData(paymentsRes.value.data)
      if (eventsRes.status  === 'fulfilled') setEvents(eventsRes.value.data)
      setLoading(false)
    }
    fetchAll()
  }, [])

  if (loading) return <Layout><Loading message="Cargando tu información..." /></Layout>

  if (error) {
    return (
      <Layout>
        <div className="player-dashboard">
          <div className="pd-error">
            <AlertTriangle size={32} />
            <p>{error}</p>
          </div>
        </div>
      </Layout>
    )
  }

  if (!profile) return null

  // ── Lógica de cuota del mes actual ──────────────────────
  const today      = new Date()
  const thisYear   = today.getFullYear()
  const thisMonth  = today.getMonth() + 1
  
  // Calcular último día del mes actual
  const lastDayOfMonth = new Date(thisYear, thisMonth, 0).getDate()
  const dueDate = new Date(thisYear, thisMonth - 1, lastDayOfMonth, 23, 59, 59)
  const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))

  const currentPay = payData?.payments?.find(
    p => p.period_year === thisYear && p.period_month === thisMonth
  )
  const monthlyFee = payData?.monthly_fee || 0

  const paidThisMonth    = currentPay ? parseFloat(currentPay.paid_amount) : 0
  const pendingThisMonth = currentPay
    ? Math.max(0, parseFloat(currentPay.amount) - paidThisMonth)
    : monthlyFee

  const isUpToDate   = pendingThisMonth === 0
  const isPartial    = paidThisMonth > 0 && pendingThisMonth > 0
  const isOverdue    = daysUntilDue < 0 && pendingThisMonth > 0

  // Lógica de colores progresivos
  let payStatus
  if (isUpToDate) {
    payStatus = { label: 'Al día', variant: 'success', icon: <CheckCircle size={16} /> }
  } else if (isOverdue) {
    payStatus = { label: 'Vencido', variant: 'error', icon: <AlertTriangle size={16} /> }
  } else if (daysUntilDue <= 7 && pendingThisMonth > 0) {
    // Últimos 7 días: rojo (urgente)
    payStatus = { label: `Vence en ${daysUntilDue} día${daysUntilDue !== 1 ? 's' : ''}`, variant: 'error', icon: <AlertTriangle size={16} /> }
  } else if (daysUntilDue <= 10 && pendingThisMonth > 0) {
    // Entre 7 y 10 días: amarillo (advertencia)
    payStatus = { label: `Vence en ${daysUntilDue} días`, variant: 'warning', icon: <Clock size={16} /> }
  } else if (isPartial) {
    payStatus = { label: 'Parcial', variant: 'info', icon: <Clock size={16} /> }
  } else {
    payStatus = { label: 'Pendiente', variant: 'success', icon: <Clock size={16} /> }
  }

  // ── Nombre completo ──────────────────────────────────────
  const fullName    = `${profile.first_name} ${profile.last_name}`.trim() || user?.username || 'Jugador'
  const displayName = profile.first_name || user?.username || 'Jugador'

  return (
    <Layout>
      <div className="player-dashboard">

        {/* ── Tarjeta perfil ── */}
        <Card className="player-profile-card">
          <div className="player-profile">
            <Avatar name={fullName} size="xl" />
            <div className="player-info">
              <div className="player-header">
                <div>
                  <h2 className="player-name">{displayName}</h2>
                  <p className="player-position">
                    {profile.position || 'Sin posición'}
                    {profile.jersey_number ? ` · #${profile.jersey_number}` : ''}
                  </p>
                </div>
                <Badge variant="success" size="md">Activo</Badge>
              </div>
            </div>
          </div>
        </Card>

        {/* ── Panel cuota del mes actual ── */}
        <Card className="quota-panel">
          <div className="quota-header">
            <div className="quota-title">
              <DollarSign size={20} />
              <h3>Cuota {MESES[thisMonth]} {thisYear}</h3>
            </div>
            <Badge variant={payStatus.variant} size="md">
              {payStatus.icon} {payStatus.label}
            </Badge>
          </div>

          <div className="quota-amounts">
            <div className="quota-item">
              <span className="quota-label">Cuota mensual</span>
              <span className="quota-value">{formatCurrency(monthlyFee)}</span>
            </div>
            <div className="quota-item">
              <span className="quota-label">Abonado</span>
              <span className={`quota-value ${isUpToDate ? 'text-success' : ''}`}>
                {formatCurrency(paidThisMonth)}
              </span>
            </div>
            <div className="quota-item">
              <span className="quota-label">Pendiente</span>
              <span className={`quota-value ${pendingThisMonth > 0 ? (isOverdue ? 'text-error' : 'text-warning') : 'text-success'}`}>
                {formatCurrency(pendingThisMonth)}
              </span>
            </div>
          </div>

          {/* Barra de progreso */}
          {monthlyFee > 0 && (
            <div className="quota-progress-wrap">
              <div className="quota-progress-bar">
                <div
                  className={`quota-progress-fill ${isUpToDate ? 'fill-success' : isOverdue ? 'fill-error' : 'fill-partial'}`}
                  style={{ width: `${Math.min(100, (paidThisMonth / monthlyFee) * 100)}%` }}
                />
              </div>
              <span className="quota-progress-label">
                {Math.round((paidThisMonth / monthlyFee) * 100)}% pagado
              </span>
            </div>
          )}

          {isOverdue && (
            <div className="quota-alert">
              <AlertTriangle size={14} />
              Tenés un saldo vencido. El vencimiento era a fin de mes.
            </div>
          )}

          {!isOverdue && !isUpToDate && pendingThisMonth > 0 && (
            <div className="quota-note">
              <Clock size={14} />
              Vence el {lastDayOfMonth} de {MESES[thisMonth]} ({daysUntilDue} días restantes)
            </div>
          )}
        </Card>

        {/* ── Contenido principal ── */}
        <div className="player-content">

          {/* Próximos eventos */}
          <Card title="Próximos Eventos">
            <div className="events-list">
              {events.length === 0 ? (
                <p className="empty-text">No hay eventos próximos</p>
              ) : (
                events.map(ev => {
                  const handleConfirmAttendance = async (attending) => {
                    try {
                      await api.post(`/events/${ev.event_id}/attendance`, { attending })
                      // Recargar eventos
                      const res = await api.get('/players/me/events')
                      setEvents(res.data)
                    } catch (err) {
                      console.error('Error confirmando asistencia:', err)
                      alert('Error al confirmar asistencia')
                    }
                  }

                  return (
                    <div key={ev.event_id} className="event-item">
                      <div className="event-icon">
                        <Calendar size={18} />
                      </div>
                      <div className="event-content">
                        <h4 className="event-title">{ev.title}</h4>
                        <p className="event-datetime">
                          {ev.event_date ? new Date(ev.event_date + 'T12:00:00').toLocaleDateString('es-AR', {
                            day: '2-digit', month: '2-digit', year: 'numeric'
                          }) : 'Sin fecha'} · {ev.event_time?.slice(0, 5) || '--:--'}
                          {ev.location ? ` · ${ev.location}` : ''}
                        </p>
                        {ev.opponent && <p className="event-opponent">vs {ev.opponent}</p>}
                        {ev.player_confirmed === 1 && (
                          <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--success)', fontWeight: 500 }}>
                            ✓ Confirmaste asistencia
                          </p>
                        )}
                        {ev.player_confirmed === -1 && (
                          <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--error)', fontWeight: 500 }}>
                            ✗ Confirmaste que no asistirás
                          </p>
                        )}
                      </div>
                      <div className="event-actions">
                        <Badge
                          variant={ev.event_type === 'partido' ? 'burgundy' : ev.event_type === 'entrenamiento' ? 'info' : 'warning'}
                          size="sm"
                        >
                          {ev.event_type === 'partido' ? 'Partido'
                            : ev.event_type === 'entrenamiento' ? 'Entreno'
                            : ev.event_type}
                        </Badge>
                        {(!ev.player_confirmed || ev.player_confirmed === 0) && (
                          <div className="event-actions-buttons">
                            <button
                              onClick={() => handleConfirmAttendance(true)}
                              className="event-btn-confirm"
                            >
                              Asistiré
                            </button>
                            <button
                              onClick={() => handleConfirmAttendance(false)}
                              className="event-btn-cancel"
                            >
                              No asistiré
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </Card>

          {/* Historial de cuotas */}
          <Card title="Historial de Cuotas">
            <div className="payments-history">
              {!payData?.payments?.length ? (
                <p className="empty-text">Sin registros de pago aún</p>
              ) : (
                payData.payments.map(p => {
                  const pending = Math.max(0, (p.amount || 0) - (p.paid_amount || 0))
                  let variant = 'warning'
                  if (p.status === 'pagado')  variant = 'success'
                  if (p.status === 'vencido') variant = 'error'
                  if (p.status === 'parcial') variant = 'info'

                  return (
                    <div key={p.payment_id} className="history-item">
                      <div className="history-period">
                        <span className="history-month">{MESES[p.period_month] || '-'} {p.period_year || ''}</span>
                        <Badge variant={variant} size="sm">{p.status}</Badge>
                      </div>
                      <div className="history-amounts">
                        <div className="ha-item">
                          <span className="ha-label">Cuota</span>
                          <span className="ha-value">{formatCurrency(p.amount)}</span>
                        </div>
                        <div className="ha-item">
                          <span className="ha-label">Pagado</span>
                          <span className="ha-value text-success">{formatCurrency(p.paid_amount)}</span>
                        </div>
                        {pending > 0 && (
                          <div className="ha-item">
                            <span className="ha-label">Pendiente</span>
                            <span className="ha-value text-error">{formatCurrency(pending)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </Card>

          {/* Stats */}
          <Card title="Estadísticas">
            <div className="player-stats-list">
              <div className="stat-row">
                <div className="stat-icon"><TrendingUp size={16} /></div>
                <span className="stat-label">Partidos jugados</span>
                <span className="stat-value">{profile.stats?.totalMatches || 0}</span>
              </div>
              <div className="stat-row">
                <div className="stat-icon"><Shield size={16} /></div>
                <span className="stat-label">Entrenamientos</span>
                <span className="stat-value">{profile.stats?.totalTrainings || 0}</span>
              </div>
              <div className="stat-row">
                <div className="stat-icon"><CheckCircle size={16} /></div>
                <span className="stat-label">Asistencia</span>
                <span className="stat-value">{profile.stats?.attendanceRate || 0}%</span>
              </div>
            </div>
          </Card>

        </div>
      </div>
    </Layout>
  )
}
