import { useEffect, useState, useCallback } from 'react'
import {
  Plus, Search, DollarSign, Calendar, Filter,
  ChevronDown, Settings, PlusCircle, X, AlertCircle
} from 'lucide-react'
import api from '../utils/api'
import { useAuthStore } from '../utils/authStore'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import Loading from '../components/Loading'
import Modal from '../components/Modal'
import '../styles/Payments.css'

const MESES = [
  '', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

const METODOS_PAGO = [
  { value: 'efectivo',      label: 'Efectivo' },
  { value: 'transferencia', label: 'Transferencia' },
  { value: 'tarjeta',       label: 'Tarjeta' },
]

export default function Payments() {
  const user = useAuthStore(state => state.user)

  const [payments, setPayments]       = useState([])
  const [players, setPlayers]         = useState([])
  const [monthlyFee, setMonthlyFee]   = useState(0)
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)
  const [searchTerm, setSearchTerm]   = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  // Filtros de período (por defecto: mes actual)
  const today = new Date()
  const [filterYear, setFilterYear]   = useState(today.getFullYear())
  const [filterMonth, setFilterMonth] = useState(today.getMonth() + 1)

  // Modal registrar pago
  const [showModal, setShowModal]     = useState(false)
  const [formError, setFormError]     = useState(null)
  const [saving, setSaving]           = useState(false)
  const [form, setForm]               = useState({
    player_id:      '',
    period_year:    today.getFullYear(),
    period_month:   today.getMonth() + 1,
    paid_amount:    '',
    payment_method: 'efectivo',
    notes:          '',
  })

  // Modal agregar pago parcial
  const [showAddModal, setShowAddModal]   = useState(false)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [addForm, setAddForm]             = useState({ additional_amount: '', payment_method: 'efectivo', notes: '' })
  const [addError, setAddError]           = useState(null)
  const [addSaving, setAddSaving]         = useState(false)

  // Modal configurar cuota
  const [showFeeModal, setShowFeeModal]   = useState(false)
  const [newFee, setNewFee]               = useState('')
  const [feeSaving, setFeeSaving]         = useState(false)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const params = {}
      if (filterYear)  params.year  = filterYear
      if (filterMonth) params.month = filterMonth
      if (filterStatus !== 'all') params.status = filterStatus

      const [paymentsRes, feeRes] = await Promise.all([
        api.get('/payments', { params }),
        api.get('/payments/monthly-fee'),
      ])
      setPayments(paymentsRes.data)
      setMonthlyFee(feeRes.data.amount)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar pagos')
    } finally {
      setLoading(false)
    }
  }, [filterYear, filterMonth, filterStatus])

  const fetchPlayers = useCallback(async () => {
    try {
      const { data } = await api.get('/players')
      setPlayers(data)
    } catch (_) { /* silenciar */ }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])
  useEffect(() => { fetchPlayers() }, [fetchPlayers])

  // ── Helpers ──────────────────────────────────────────────
  const formatCurrency = (v) =>
    new Intl.NumberFormat('es-AR', {
      style: 'currency', currency: 'ARS', minimumFractionDigits: 0
    }).format(v || 0)

  const formatDate = (d) => {
    if (!d) return '-'
    return new Date(d).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  const getStatusVariant = (s) => {
    if (!s) return 'secondary'
    const n = s.toLowerCase()
    if (n === 'pagado')    return 'success'
    if (n === 'parcial')   return 'info'
    if (n === 'pendiente') return 'warning'
    if (n === 'vencido')   return 'error'
    return 'secondary'
  }

  const periodoLabel = (year, month) =>
    month ? `${MESES[month]} ${year}` : '-'

  // ── Filtro local (búsqueda por nombre) ───────────────────
  const filtered = payments.filter(p => {
    const name = `${p.first_name} ${p.last_name}`.toLowerCase()
    return name.includes(searchTerm.toLowerCase())
  })

  // ── Registrar nuevo pago ──────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)
    if (!form.player_id) return setFormError('Seleccioná un jugador')
    if (form.paid_amount === '') return setFormError('Ingresá el monto abonado')

    try {
      setSaving(true)
      await api.post('/payments', {
        player_id:      parseInt(form.player_id),
        period_year:    parseInt(form.period_year),
        period_month:   parseInt(form.period_month),
        paid_amount:    parseFloat(form.paid_amount),
        payment_method: form.payment_method,
        notes:          form.notes || undefined,
      })
      setShowModal(false)
      setForm({
        player_id: '', period_year: today.getFullYear(),
        period_month: today.getMonth() + 1, paid_amount: '',
        payment_method: 'efectivo', notes: ''
      })
      await fetchAll()
    } catch (err) {
      setFormError(err.response?.data?.error || 'Error al registrar el pago')
    } finally {
      setSaving(false)
    }
  }

  // ── Agregar pago adicional ────────────────────────────────
  const handleAddPayment = async (e) => {
    e.preventDefault()
    setAddError(null)
    if (!addForm.additional_amount) return setAddError('Ingresá el monto a agregar')

    try {
      setAddSaving(true)
      await api.put(`/payments/${selectedPayment.id}`, {
        additional_amount: parseFloat(addForm.additional_amount),
        payment_method:    addForm.payment_method,
        notes:             addForm.notes || undefined,
      })
      setShowAddModal(false)
      setAddForm({ additional_amount: '', payment_method: 'efectivo', notes: '' })
      setSelectedPayment(null)
      await fetchAll()
    } catch (err) {
      setAddError(err.response?.data?.error || 'Error al actualizar el pago')
    } finally {
      setAddSaving(false)
    }
  }

  // ── Actualizar cuota mensual ──────────────────────────────
  const handleSaveFee = async (e) => {
    e.preventDefault()
    try {
      setFeeSaving(true)
      const { data } = await api.put('/payments/monthly-fee', { amount: parseFloat(newFee) })
      setMonthlyFee(data.amount)
      setShowFeeModal(false)
    } catch (_) { /* silenciar */ } finally {
      setFeeSaving(false)
    }
  }

  // ── Años para el selector ─────────────────────────────────
  const years = [today.getFullYear() - 1, today.getFullYear(), today.getFullYear() + 1]

  if (loading) return <Layout><Loading message="Cargando pagos..." /></Layout>

  return (
    <Layout>
      <div className="payments-page">

        {/* ── Header ── */}
        <div className="payments-header">
          <div>
            <h1>Pagos</h1>
            <p className="text-muted">
              Cuota mensual: <strong>{formatCurrency(monthlyFee)}</strong>
              {user?.role !== 'player' && (
                <button
                  className="fee-edit-btn"
                  onClick={() => { setNewFee(String(monthlyFee)); setShowFeeModal(true) }}
                  title="Modificar cuota mensual"
                >
                  <Settings size={14} />
                </button>
              )}
            </p>
          </div>
          {user?.role !== 'player' && (
            <Button variant="primary" icon={<Plus size={18} />} onClick={() => setShowModal(true)}>
              Registrar Pago
            </Button>
          )}
        </div>

        {error && (
          <div className="payments-error">
            <AlertCircle size={16} />
            {error}
            <button onClick={fetchAll} className="retry-btn">Reintentar</button>
          </div>
        )}

        {/* ── Filtros ── */}
        <div className="payments-filters">
          <div className="payments-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar jugador..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="period-filters">
            <select
              className="period-select"
              value={filterMonth}
              onChange={(e) => setFilterMonth(parseInt(e.target.value))}
            >
              <option value={0}>Todos los meses</option>
              {MESES.slice(1).map((m, i) => (
                <option key={i + 1} value={i + 1}>{m}</option>
              ))}
            </select>
            <select
              className="period-select"
              value={filterYear}
              onChange={(e) => setFilterYear(parseInt(e.target.value))}
            >
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          <div className="filter-buttons">
            {['all', 'pendiente', 'parcial', 'pagado', 'vencido'].map(s => (
              <button
                key={s}
                className={`filter-btn ${filterStatus === s ? 'active' : ''}`}
                onClick={() => setFilterStatus(s)}
              >
                {s === 'all' ? <><Filter size={14} /> Todos</> : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* ── Tarjetas resumen responsive ── */}
        <div className="payments-summary">
          <div className="summary-card summary-total">
            <span className="summary-label">Total registrados</span>
            <span className="summary-value">{payments.length}</span>
          </div>
          <div className="summary-card summary-paid">
            <span className="summary-label">Pagados</span>
            <span className="summary-value">{payments.filter(p => p.status_name === 'pagado').length}</span>
          </div>
          <div className="summary-card summary-partial">
            <span className="summary-label">Parciales</span>
            <span className="summary-value">{payments.filter(p => p.status_name === 'parcial').length}</span>
          </div>
          <div className="summary-card summary-overdue">
            <span className="summary-label">Vencidos / Pendientes</span>
            <span className="summary-value">
              {payments.filter(p => p.status_name === 'vencido' || p.status_name === 'pendiente').length}
            </span>
          </div>
        </div>

        {/* ── Tabla / Tarjetas de pagos ── */}
        <Card>
          {/* Vista tabla — escritorio */}
          <div className="table-container">
            <table className="payments-table">
              <thead>
                <tr>
                  <th>Jugador</th>
                  <th>Período</th>
                  <th>Cuota</th>
                  <th>Abonado</th>
                  <th>Pendiente</th>
                  <th>Vence</th>
                  <th>Estado</th>
                  {user?.role !== 'player' && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map(payment => {
                  const pending = Math.max(0, (payment.amount || 0) - (payment.paid_amount || 0))
                  const canAdd  = payment.status_name !== 'pagado' && payment.status_name !== 'cancelado'
                  return (
                    <tr key={payment.id}>
                      <td>
                        <div className="player-name">
                          {payment.first_name} {payment.last_name}
                        </div>
                      </td>
                      <td>
                        <div className="period-cell">
                          <Calendar size={14} />
                          {periodoLabel(payment.period_year, payment.period_month)}
                        </div>
                      </td>
                      <td>
                        <span className="amount-total">{formatCurrency(payment.amount)}</span>
                      </td>
                      <td>
                        <span className="amount-paid">{formatCurrency(payment.paid_amount)}</span>
                      </td>
                      <td>
                        <span className={`amount-pending ${pending > 0 ? 'has-pending' : ''}`}>
                          {formatCurrency(pending)}
                        </span>
                      </td>
                      <td>
                        <span className="due-date">{formatDate(payment.due_date)}</span>
                      </td>
                      <td>
                        <Badge variant={getStatusVariant(payment.status_name)} size="sm">
                          {payment.status_name || '-'}
                        </Badge>
                      </td>
                      {user?.role !== 'player' && (
                        <td>
                          {canAdd && (
                            <button
                              className="action-btn"
                              title="Agregar pago"
                              onClick={() => {
                                setSelectedPayment(payment)
                                setAddForm({ additional_amount: '', payment_method: 'efectivo', notes: '' })
                                setAddError(null)
                                setShowAddModal(true)
                              }}
                            >
                              <PlusCircle size={16} />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Vista tarjetas — móvil */}
          <div className="payments-cards">
            {filtered.map(payment => {
              const pending = Math.max(0, (payment.amount || 0) - (payment.paid_amount || 0))
              const canAdd  = payment.status_name !== 'pagado' && payment.status_name !== 'cancelado'
              return (
                <div key={payment.id} className="payment-card-item">
                  <div className="pci-header">
                    <span className="pci-player">{payment.first_name} {payment.last_name}</span>
                    <Badge variant={getStatusVariant(payment.status_name)} size="sm">
                      {payment.status_name || '-'}
                    </Badge>
                  </div>
                  <div className="pci-period">
                    <Calendar size={13} />
                    {periodoLabel(payment.period_year, payment.period_month)} · vence {formatDate(payment.due_date)}
                  </div>
                  <div className="pci-amounts">
                    <div className="pci-amt">
                      <span className="pci-amt-label">Cuota</span>
                      <span className="pci-amt-value">{formatCurrency(payment.amount)}</span>
                    </div>
                    <div className="pci-amt">
                      <span className="pci-amt-label">Abonado</span>
                      <span className="pci-amt-value amount-paid">{formatCurrency(payment.paid_amount)}</span>
                    </div>
                    <div className="pci-amt">
                      <span className="pci-amt-label">Pendiente</span>
                      <span className={`pci-amt-value ${pending > 0 ? 'amount-pending has-pending' : 'amount-pending'}`}>
                        {formatCurrency(pending)}
                      </span>
                    </div>
                  </div>
                  {user?.role !== 'player' && canAdd && (
                    <button
                      className="pci-add-btn"
                      onClick={() => {
                        setSelectedPayment(payment)
                        setAddForm({ additional_amount: '', payment_method: 'efectivo', notes: '' })
                        setAddError(null)
                        setShowAddModal(true)
                      }}
                    >
                      <PlusCircle size={14} /> Agregar pago
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          {filtered.length === 0 && (
            <div className="empty-state">
              <DollarSign size={48} />
              <h3>No se encontraron pagos</h3>
              <p>
                {searchTerm
                  ? 'Intenta con otro nombre'
                  : `No hay registros para ${MESES[filterMonth] || 'este período'} ${filterYear}`
                }
              </p>
              {!searchTerm && user?.role !== 'player' && (
                <Button variant="primary" icon={<Plus size={18} />} onClick={() => setShowModal(true)}>
                  Registrar Pago
                </Button>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* ══ Modal: Registrar nuevo pago ══ */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Registrar Pago">
        <form onSubmit={handleSubmit} className="payment-form">
          {formError && (
            <div className="form-error">
              <AlertCircle size={15} /> {formError}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Jugador *</label>
              <select
                className="form-select"
                value={form.player_id}
                onChange={(e) => setForm(f => ({ ...f, player_id: e.target.value }))}
                required
              >
                <option value="">Seleccionar jugador</option>
                {players.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.first_name} {p.last_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row form-row-2">
            <div className="form-group">
              <label className="form-label">Mes *</label>
              <select
                className="form-select"
                value={form.period_month}
                onChange={(e) => setForm(f => ({ ...f, period_month: parseInt(e.target.value) }))}
              >
                {MESES.slice(1).map((m, i) => (
                  <option key={i + 1} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Año *</label>
              <select
                className="form-select"
                value={form.period_year}
                onChange={(e) => setForm(f => ({ ...f, period_year: parseInt(e.target.value) }))}
              >
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row form-row-2">
            <div className="form-group">
              <label className="form-label">
                Monto abonado *
                <span className="form-hint">Cuota: {formatCurrency(monthlyFee)}</span>
              </label>
              <input
                type="number"
                className="form-input"
                placeholder="0"
                min="0"
                step="0.01"
                value={form.paid_amount}
                onChange={(e) => setForm(f => ({ ...f, paid_amount: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Método de pago</label>
              <select
                className="form-select"
                value={form.payment_method}
                onChange={(e) => setForm(f => ({ ...f, payment_method: e.target.value }))}
              >
                {METODOS_PAGO.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Observaciones</label>
            <textarea
              className="form-textarea"
              placeholder="Notas opcionales..."
              rows={2}
              value={form.notes}
              onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          <div className="form-actions">
            <Button variant="outline" type="button" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" loading={saving}>
              Registrar
            </Button>
          </div>
        </form>
      </Modal>

      {/* ══ Modal: Agregar pago parcial ══ */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={`Agregar pago — ${selectedPayment ? `${selectedPayment.first_name} ${selectedPayment.last_name}` : ''}`}
      >
        {selectedPayment && (
          <div className="add-payment-info">
            <span>Período: <strong>{periodoLabel(selectedPayment.period_year, selectedPayment.period_month)}</strong></span>
            <span>Pendiente: <strong className="amount-pending has-pending">{formatCurrency(Math.max(0, selectedPayment.amount - selectedPayment.paid_amount))}</strong></span>
          </div>
        )}
        <form onSubmit={handleAddPayment} className="payment-form">
          {addError && (
            <div className="form-error">
              <AlertCircle size={15} /> {addError}
            </div>
          )}

          <div className="form-row form-row-2">
            <div className="form-group">
              <label className="form-label">Monto a agregar *</label>
              <input
                type="number"
                className="form-input"
                placeholder="0"
                min="0.01"
                step="0.01"
                value={addForm.additional_amount}
                onChange={(e) => setAddForm(f => ({ ...f, additional_amount: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Método de pago</label>
              <select
                className="form-select"
                value={addForm.payment_method}
                onChange={(e) => setAddForm(f => ({ ...f, payment_method: e.target.value }))}
              >
                {METODOS_PAGO.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Observaciones</label>
            <textarea
              className="form-textarea"
              placeholder="Notas opcionales..."
              rows={2}
              value={addForm.notes}
              onChange={(e) => setAddForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          <div className="form-actions">
            <Button variant="outline" type="button" onClick={() => setShowAddModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" loading={addSaving}>
              Agregar
            </Button>
          </div>
        </form>
      </Modal>

      {/* ══ Modal: Configurar cuota mensual ══ */}
      <Modal isOpen={showFeeModal} onClose={() => setShowFeeModal(false)} title="Configurar Cuota Mensual">
        <form onSubmit={handleSaveFee} className="payment-form">
          <div className="form-group">
            <label className="form-label">Valor de la cuota mensual</label>
            <input
              type="number"
              className="form-input"
              placeholder="0"
              min="0"
              step="0.01"
              value={newFee}
              onChange={(e) => setNewFee(e.target.value)}
              required
            />
            <p className="form-hint-block">
              Este valor se aplica a todos los nuevos registros de pago.
              Los registros existentes no se modifican.
            </p>
          </div>
          <div className="form-actions">
            <Button variant="outline" type="button" onClick={() => setShowFeeModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" loading={feeSaving}>
              Guardar
            </Button>
          </div>
        </form>
      </Modal>
    </Layout>
  )
}

