import { useState, useEffect } from 'react'
import { DollarSign, CheckCircle, Clock, AlertTriangle } from 'lucide-react'
import api from '../utils/api'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Badge from '../components/Badge'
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

export default function PlayerPayments() {
  const [payData, setPayData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    api.get('/players/me/payments')
      .then(res => setPayData(res.data))
      .catch(err => setError(err.response?.data?.error || 'Error al cargar pagos'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Layout><Loading message="Cargando pagos..." /></Layout>

  if (error) {
    return (
      <Layout>
        <div className="player-dashboard">
          <div className="pd-error"><AlertTriangle size={32} /><p>{error}</p></div>
        </div>
      </Layout>
    )
  }

  const today    = new Date()
  const thisYear  = today.getFullYear()
  const thisMonth = today.getMonth() + 1
  
  // Calcular último día del mes actual
  const lastDayOfMonth = new Date(thisYear, thisMonth, 0).getDate()
  const dueDate = new Date(thisYear, thisMonth - 1, lastDayOfMonth, 23, 59, 59)
  const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))

  const monthlyFee   = payData?.monthly_fee || 0
  const currentPay   = payData?.payments?.find(
    p => p.period_year === thisYear && p.period_month === thisMonth
  )
  const paidThisMonth    = currentPay ? parseFloat(currentPay.paid_amount) : 0
  const pendingThisMonth = currentPay
    ? Math.max(0, parseFloat(currentPay.amount) - paidThisMonth)
    : monthlyFee

  const isUpToDate = pendingThisMonth === 0
  const isPartial  = paidThisMonth > 0 && pendingThisMonth > 0
  const isOverdue  = daysUntilDue < 0 && pendingThisMonth > 0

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

  return (
    <Layout>
      <div className="player-dashboard">
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.75rem', fontWeight: 700, color: 'var(--gray-900)' }}>
            Mis Pagos
          </h1>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>
            Estado de tus cuotas mensuales
          </p>
        </div>

        {/* Cuota del mes actual */}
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

        {/* Historial completo */}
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
                      <span className="history-month">
                        {MESES[p.period_month] || '-'} {p.period_year || ''}
                      </span>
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
      </div>
    </Layout>
  )
}
