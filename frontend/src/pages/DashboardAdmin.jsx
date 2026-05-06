import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../utils/authStore'
import { Users, DollarSign, Calendar, AlertCircle, TrendingUp, TrendingDown, CheckCircle, XCircle } from 'lucide-react'
import api from '../utils/api'
import Layout from '../components/Layout'
import StatCard from '../components/StatCard'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import Loading from '../components/Loading'
import '../styles/Dashboard.css'

export default function DashboardAdmin() {
  const user = useAuthStore(state => state.user)
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [paymentsChart, setPaymentsChart] = useState(null)
  const [attendanceStats, setAttendanceStats] = useState(null)
  const [financialSummary, setFinancialSummary] = useState(null)
  const [financialChart, setFinancialChart] = useState(null)
  const [eventsCurrentMonth, setEventsCurrentMonth] = useState([])
  const [selectedEventId, setSelectedEventId] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  useEffect(() => {
    if (eventsCurrentMonth.length > 0) {
      fetchAttendanceStats()
    }
  }, [selectedEventId])

  const fetchAttendanceStats = async () => {
    try {
      const params = selectedEventId !== 'all' ? { event_id: selectedEventId } : {}
      const { data: attendanceData } = await api.get('/dashboard/attendance-stats', { params })
      setAttendanceStats(attendanceData)
    } catch (err) {
      console.error('Error fetching attendance stats:', err)
    }
  }

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Obtener estadísticas generales
      const { data: statsData } = await api.get('/dashboard/admin')
      setStats(statsData.stats)
      
      // Obtener datos de pagos para el gráfico
      const { data: chartData } = await api.get('/dashboard/payments-chart')
      setPaymentsChart(chartData)

      // Obtener eventos del mes actual
      const { data: eventsData } = await api.get('/dashboard/events-current-month')
      setEventsCurrentMonth(eventsData)

      // Obtener estadísticas de asistencias
      const { data: attendanceData } = await api.get('/dashboard/attendance-stats')
      setAttendanceStats(attendanceData)

      // Obtener resumen financiero
      const { data: financialData } = await api.get('/dashboard/financial-summary')
      setFinancialSummary(financialData)

      // Obtener gráfico financiero
      const { data: financialChartData } = await api.get('/dashboard/financial-chart')
      setFinancialChart(financialChartData)
    } catch (err) {
      console.error('Error fetching dashboard:', err)
      setError(err.response?.data?.error || 'Error al cargar el dashboard')
    } finally {
      setLoading(false)
    }
  }

  // Generar datos del gráfico desde el backend
  const monthlyData = paymentsChart ? paymentsChart.months.map((month, index) => ({
    month,
    amount: paymentsChart.amounts.paid[index]
  })) : []

  // Actividad reciente (TODO: obtener del backend /api/dashboard/activity)
  const recentActivity = [
    { id: 1, type: 'payment', message: 'Pago registrado recientemente', time: 'Hace 5 min', badge: 'success' },
    { id: 2, type: 'player', message: `${stats?.totalPlayers || 0} jugadores en total`, time: 'Actualizado', badge: 'info' },
    { id: 3, type: 'event', message: 'Revisa los próximos eventos', time: 'Hoy', badge: 'burgundy' },
  ]

  if (loading) {
    return (
      <Layout>
        <Loading message="Cargando dashboard..." />
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout>
        <div className="error-state">
          <div className="error-state-title">Error</div>
          <div className="error-state-message">{error}</div>
          <Button onClick={fetchDashboardData} variant="primary" size="sm">
            Reintentar
          </Button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="dashboard-header">
        <div>
          <h1>Dashboard Administrativo</h1>
          <p className="dashboard-subtitle">
            Bienvenido, {user?.email}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatCard
          title="Total Jugadores"
          value={stats?.totalPlayers || 0}
          icon={<Users />}
          trend={5.2}
          color="burgundy"
          subtitle="Registrados en el equipo"
        />
        <StatCard
          title="Ingresos del Mes"
          value={`$${stats?.monthlyIncome?.toLocaleString() || 0}`}
          icon={<TrendingUp />}
          trend={12.5}
          color="success"
          subtitle="Pagos recibidos"
        />
        <StatCard
          title="Egresos del Mes"
          value={`$${financialSummary?.expenses?.toLocaleString() || 0}`}
          icon={<TrendingDown />}
          color="error"
          subtitle="Gastos del equipo"
        />
        <StatCard
          title="Dinero en Caja"
          value={`$${financialSummary?.totalBalance?.toLocaleString() || 0}`}
          icon={<DollarSign />}
          trend={financialSummary?.totalBalance > 0 ? 8.3 : -4.2}
          color={financialSummary?.totalBalance >= 0 ? 'success' : 'error'}
          subtitle="Balance total acumulado"
        />
        <StatCard
          title="Asistencias"
          value={`${attendanceStats?.attendanceRate?.toFixed(0) || 0}%`}
          icon={<CheckCircle />}
          color="info"
          subtitle={`${attendanceStats?.attended || 0} de ${attendanceStats?.attended + attendanceStats?.notAttended || 0} asistieron`}
        />
        <StatCard
          title="Próximos Eventos"
          value={stats?.upcomingEvents || 0}
          icon={<Calendar />}
          color="burgundy"
          subtitle="Eventos programados"
        />
      </div>

      {/* Main Content - 2 columns */}
      <div className="dashboard-content">
        {/* Left Column - Chart */}
        <div className="dashboard-main">
          <Card title="Pagos Mensuales" actions={
            <Button variant="ghost" size="sm">Ver todo</Button>
          }>
            <div className="chart-container">
              <div className="bar-chart">
                {monthlyData.map((item, index) => {
                  const maxAmount = Math.max(...monthlyData.map(d => d.amount))
                  const height = (item.amount / maxAmount) * 100
                  
                  return (
                    <div key={index} className="bar-item">
                      <div className="bar-column">
                        <div 
                          className="bar-fill" 
                          style={{ height: `${height}%` }}
                          title={`$${item.amount.toLocaleString()}`}
                        />
                      </div>
                      <div className="bar-label">{item.month}</div>
                      <div className="bar-value">${(item.amount / 1000).toFixed(0)}k</div>
                    </div>
                  )
                })}
              </div>
            </div>
          </Card>

          {/* Financial Chart - Ingresos vs Egresos */}
          <Card title="Ingresos vs Egresos" subtitle="Comparativa mensual del año actual">
            <div className="chart-container">
              <div className="bar-chart" style={{ display: 'flex', gap: '0.5rem' }}>
                {financialChart?.months.map((month, index) => {
                  const income = financialChart.income[index] || 0
                  const expense = financialChart.expenses[index] || 0
                  const maxAmount = Math.max(
                    ...financialChart.income, 
                    ...financialChart.expenses
                  )
                  const incomeHeight = maxAmount > 0 ? (income / maxAmount) * 100 : 0
                  const expenseHeight = maxAmount > 0 ? (expense / maxAmount) * 100 : 0
                  
                  return (
                    <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'flex-end', height: '150px' }}>
                        {/* Barra de Ingresos */}
                        <div style={{ 
                          width: '20px',
                          height: `${incomeHeight}%`,
                          backgroundColor: 'var(--success)',
                          borderRadius: '4px 4px 0 0',
                          transition: 'height 0.3s ease'
                        }} title={`Ingresos: $${income.toLocaleString()}`} />
                        
                        {/* Barra de Egresos */}
                        <div style={{ 
                          width: '20px',
                          height: `${expenseHeight}%`,
                          backgroundColor: 'var(--error)',
                          borderRadius: '4px 4px 0 0',
                          transition: 'height 0.3s ease'
                        }} title={`Egresos: $${expense.toLocaleString()}`} />
                      </div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{month}</div>
                    </div>
                  )
                })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--gray-200)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: 'var(--success)', borderRadius: '2px' }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--gray-600)' }}>Ingresos</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: 'var(--error)', borderRadius: '2px' }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--gray-600)' }}>Egresos</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Attendance Stats Chart */}
          <Card title="Estadísticas de Asistencias" subtitle="Comparativa del mes actual">
            {/* Filtro de evento */}
            <div style={{ padding: '0 0 1rem 0', borderBottom: '1px solid var(--gray-200)', marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.875rem', color: 'var(--gray-700)', fontWeight: 500, marginBottom: '0.5rem', display: 'block' }}>
                Filtrar por evento:
              </label>
              <select 
                value={selectedEventId} 
                onChange={(e) => setSelectedEventId(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '0.5rem', 
                  border: '1px solid var(--gray-300)', 
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.875rem',
                  backgroundColor: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="all">Todos los eventos del mes</option>
                {eventsCurrentMonth.map(event => (
                  <option key={event.id} value={event.id}>
                    {event.title} - {new Date(event.event_date).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' })}
                  </option>
                ))}
              </select>
            </div>

            <div className="chart-container" style={{ padding: '1rem 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', height: '200px', gap: '2rem' }}>
                {/* Asistieron */}
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ 
                    height: attendanceStats?.attended ? `${(attendanceStats.attended / (attendanceStats.attended + attendanceStats.notAttended)) * 180}px` : '0px',
                    backgroundColor: 'var(--success)',
                    borderRadius: '8px 8px 0 0',
                    margin: '0 auto',
                    width: '80px',
                    transition: 'height 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold'
                  }}>
                    {attendanceStats?.attended || 0}
                  </div>
                  <div style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--success)' }}>
                    Asistieron
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                    {attendanceStats?.attendanceRate?.toFixed(1) || 0}%
                  </div>
                </div>

                {/* No Asistieron */}
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ 
                    height: attendanceStats?.notAttended ? `${(attendanceStats.notAttended / (attendanceStats.attended + attendanceStats.notAttended)) * 180}px` : '0px',
                    backgroundColor: 'var(--error)',
                    borderRadius: '8px 8px 0 0',
                    margin: '0 auto',
                    width: '80px',
                    transition: 'height 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold'
                  }}>
                    {attendanceStats?.notAttended || 0}
                  </div>
                  <div style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--error)' }}>
                    No Asistieron
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                    {attendanceStats?.notAttended ? ((attendanceStats.notAttended / (attendanceStats.attended + attendanceStats.notAttended)) * 100).toFixed(1) : 0}%
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'center', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--gray-200)' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                  Total de eventos: <strong>{attendanceStats?.totalEvents || 0}</strong> • 
                  Promedio por evento: <strong>{attendanceStats?.averagePerEvent?.toFixed(1) || 0}</strong>
                </span>
              </div>
            </div>
          </Card>

          {/* Financial Summary */}
          <Card title="Resumen Financiero" subtitle="Balance total acumulado">
            <div style={{ padding: '1rem 0' }}>
              {/* Balance principal */}
              <div style={{ 
                textAlign: 'center', 
                padding: '1.5rem',
                backgroundColor: financialSummary?.totalBalance >= 0 ? 'var(--success-light)' : 'var(--error-light)',
                borderRadius: 'var(--radius-lg)',
                marginBottom: '1.5rem'
              }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
                  💰 Dinero en Caja (Total)
                </div>
                <div style={{ 
                  fontSize: '2rem', 
                  fontWeight: 700,
                  color: financialSummary?.totalBalance >= 0 ? 'var(--success)' : 'var(--error)'
                }}>
                  ${financialSummary?.totalBalance?.toLocaleString() || 0}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.5rem' }}>
                  Total ingresos: ${financialSummary?.totalIncome?.toLocaleString() || 0} - 
                  Total egresos: ${financialSummary?.totalExpenses?.toLocaleString() || 0}
                </div>
              </div>

              {/* Ingresos vs Egresos */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ textAlign: 'center', padding: '1rem', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)' }}>
                  <TrendingUp size={24} style={{ color: 'var(--success)', marginBottom: '0.5rem' }} />
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-600)', marginBottom: '0.25rem' }}>
                    Ingresos
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--success)' }}>
                    ${financialSummary?.income?.toLocaleString() || 0}
                  </div>
                </div>
                <div style={{ textAlign: 'center', padding: '1rem', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)' }}>
                  <TrendingDown size={24} style={{ color: 'var(--error)', marginBottom: '0.5rem' }} />
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-600)', marginBottom: '0.25rem' }}>
                    Egresos
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--error)' }}>
                    ${financialSummary?.expenses?.toLocaleString() || 0}
                  </div>
                </div>
              </div>

              {/* Egresos por categoría */}
              {financialSummary?.expensesByCategory && financialSummary.expensesByCategory.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--gray-700)' }}>
                    Egresos por Categoría
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {financialSummary.expensesByCategory.map(cat => {
                      const total = parseFloat(cat.total) || 0
                      const percentage = financialSummary.expenses > 0 
                        ? (total / financialSummary.expenses * 100).toFixed(1) 
                        : 0
                      return (
                        <div key={cat.category} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ 
                            width: '8px', 
                            height: '8px', 
                            borderRadius: '50%',
                            backgroundColor: cat.color || '#6B7280',
                            flexShrink: 0
                          }} />
                          <div style={{ flex: 1, fontSize: '0.75rem', color: 'var(--gray-600)' }}>
                            {cat.category}
                          </div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-700)' }}>
                            ${total.toLocaleString()}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', width: '40px', textAlign: 'right' }}>
                            {percentage}%
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Recent Activity */}
          <Card title="Actividad Reciente">
            <div className="activity-feed">
              {recentActivity.map(activity => (
                <div key={activity.id} className="activity-item">
                  <div className="activity-content">
                    <p className="activity-message">{activity.message}</p>
                    <span className="activity-time">{activity.time}</span>
                  </div>
                  <Badge variant={activity.badge} size="sm">
                    {activity.type}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column - Quick Actions */}
        <div className="dashboard-sidebar">
          <Card title="Acciones Rápidas">
            <div className="quick-actions">
              <Button 
                variant="primary" 
                fullWidth 
                icon={<Users />}
                onClick={() => navigate('/admin/players')}
              >
                Gestionar Jugadores
              </Button>
              <Button 
                variant="secondary" 
                fullWidth 
                icon={<TrendingUp />}
                onClick={() => navigate('/admin/payments')}
              >
                Registrar Ingreso
              </Button>
              <Button 
                variant="outline" 
                fullWidth 
                icon={<TrendingDown />}
                onClick={() => navigate('/admin/expenses')}
              >
                Registrar Egreso
              </Button>
              <Button 
                variant="outline" 
                fullWidth 
                icon={<Calendar />}
                onClick={() => navigate('/admin/events')}
              >
                Crear Evento
              </Button>
            </div>
          </Card>

          {/* Player Status Summary */}
          <Card title="Estado de Jugadores">
            <div className="player-status">
              <div className="status-item">
                <div className="status-label">
                  <span className="status-dot status-success"></span>
                  Al día
                </div>
                <span className="status-value">{stats?.playersUpToDate || 0}</span>
              </div>
              <div className="status-item">
                <div className="status-label">
                  <span className="status-dot status-warning"></span>
                  Con deuda
                </div>
                <span className="status-value">{stats?.playersWithDebt || 0}</span>
              </div>
              <div className="status-item">
                <div className="status-label">
                  <span className="status-dot status-error"></span>
                  Pendientes
                </div>
                <span className="status-value">
                  {(stats?.totalPlayers || 0) - (stats?.playersUpToDate || 0)}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  )
}
