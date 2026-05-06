import { useState, useEffect } from 'react'
import { Plus, DollarSign, Edit2, Trash2, Filter } from 'lucide-react'
import api from '../utils/api'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import Loading from '../components/Loading'
import Badge from '../components/Badge'
import '../styles/Payments.css'

export default function Expenses() {
  const [expenses, setExpenses] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const [filterCategory, setFilterCategory] = useState('')
  const [formData, setFormData] = useState({
    category_id: '',
    description: '',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0],
    payment_method: 'efectivo',
    notes: ''
  })

  useEffect(() => {
    fetchExpenses()
    fetchCategories()
  }, [filterCategory])

  const fetchExpenses = async () => {
    try {
      setLoading(true)
      const params = filterCategory ? `?category=${filterCategory}` : ''
      const response = await api.get(`/expenses${params}`)
      setExpenses(response.data)
    } catch (err) {
      console.error('Error fetching expenses:', err)
      alert('Error al cargar egresos')
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await api.get('/expenses/categories')
      setCategories(response.data)
    } catch (err) {
      console.error('Error fetching categories:', err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingExpense) {
        await api.put(`/expenses/${editingExpense.id}`, formData)
        alert('Egreso actualizado exitosamente')
      } else {
        await api.post('/expenses', formData)
        alert('Egreso registrado exitosamente')
      }
      setShowModal(false)
      resetForm()
      fetchExpenses()
    } catch (err) {
      console.error('Error saving expense:', err)
      alert(err.response?.data?.error || 'Error al guardar egreso')
    }
  }

  const handleEdit = (expense) => {
    setEditingExpense(expense)
    setFormData({
      category_id: categories.find(c => c.name === expense.category_name)?.id || '',
      description: expense.description,
      amount: expense.amount,
      expense_date: expense.expense_date,
      payment_method: expense.payment_method || 'efectivo',
      notes: expense.notes || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este egreso?')) return
    try {
      await api.delete(`/expenses/${id}`)
      alert('Egreso eliminado')
      fetchExpenses()
    } catch (err) {
      console.error('Error deleting expense:', err)
      alert('Error al eliminar egreso')
    }
  }

  const resetForm = () => {
    setEditingExpense(null)
    setFormData({
      category_id: '',
      description: '',
      amount: '',
      expense_date: new Date().toISOString().split('T')[0],
      payment_method: 'efectivo',
      notes: ''
    })
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(amount)
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr + 'T12:00:00').toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0)

  if (loading && expenses.length === 0) {
    return (
      <Layout>
        <Loading message="Cargando egresos..." />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="payments-page">
        <div className="payments-header">
          <div>
            <h1 className="payments-title">Egresos del Club</h1>
            <p className="payments-subtitle">Gestión de gastos y salidas de dinero</p>
          </div>
          <Button
            onClick={() => {
              resetForm()
              setShowModal(true)
            }}
            icon={<Plus />}
          >
            Registrar Egreso
          </Button>
        </div>

        {/* Filtros y resumen */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Filter size={18} style={{ color: 'var(--gray-400)' }} />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid var(--gray-300)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem'
              }}
            >
              <option value="">Todas las categorías</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          <Card style={{ padding: '1rem 1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <DollarSign size={20} style={{ color: 'var(--error)' }} />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-600)', marginBottom: '0.25rem' }}>
                  Total Egresos
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--error)' }}>
                  {formatCurrency(totalExpenses)}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Lista de egresos */}
        <Card>
          {expenses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--gray-400)' }}>
              <DollarSign size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p>No hay egresos registrados</p>
            </div>
          ) : (
            <div className="payments-table-wrapper">
              <table className="payments-table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Categoría</th>
                    <th>Descripción</th>
                    <th>Método</th>
                    <th style={{ textAlign: 'right' }}>Monto</th>
                    <th style={{ textAlign: 'center' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map(expense => (
                    <tr key={expense.id}>
                      <td>{formatDate(expense.expense_date)}</td>
                      <td>
                        <Badge 
                          style={{ 
                            backgroundColor: expense.category_color + '20',
                            color: expense.category_color,
                            border: `1px solid ${expense.category_color}`
                          }}
                        >
                          {expense.category_name}
                        </Badge>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{expense.description}</div>
                        {expense.notes && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>
                            {expense.notes}
                          </div>
                        )}
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>
                        {expense.payment_method || '-'}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--error)' }}>
                        {formatCurrency(expense.amount)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleEdit(expense)}
                            style={{
                              padding: '0.375rem 0.625rem',
                              border: '1px solid var(--gray-300)',
                              borderRadius: 'var(--radius-sm)',
                              background: 'white',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              color: 'var(--burgundy)'
                            }}
                            title="Editar"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(expense.id)}
                            style={{
                              padding: '0.375rem 0.625rem',
                              border: '1px solid var(--error-light)',
                              borderRadius: 'var(--radius-sm)',
                              background: 'white',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              color: 'var(--error)'
                            }}
                            title="Eliminar"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Modal de crear/editar */}
        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false)
            resetForm()
          }}
          title={editingExpense ? 'Editar Egreso' : 'Registrar Egreso'}
        >
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
                Categoría *
              </label>
              <select
                required
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.625rem',
                  border: '1px solid var(--gray-300)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.875rem'
                }}
              >
                <option value="">Seleccionar categoría</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
                Descripción *
              </label>
              <input
                type="text"
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Ej: Pago arbitraje partido vs Rival"
                style={{
                  width: '100%',
                  padding: '0.625rem',
                  border: '1px solid var(--gray-300)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.875rem'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
                  Monto *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  style={{
                    width: '100%',
                    padding: '0.625rem',
                    border: '1px solid var(--gray-300)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
                  Fecha *
                </label>
                <input
                  type="date"
                  required
                  value={formData.expense_date}
                  onChange={(e) => setFormData({ ...formData, expense_date: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.625rem',
                    border: '1px solid var(--gray-300)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.875rem'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
                Método de Pago
              </label>
              <select
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.625rem',
                  border: '1px solid var(--gray-300)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.875rem'
                }}
              >
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="tarjeta">Tarjeta</option>
                <option value="otro">Otro</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
                Notas
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Notas adicionales..."
                rows={3}
                style={{
                  width: '100%',
                  padding: '0.625rem',
                  border: '1px solid var(--gray-300)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.875rem',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowModal(false)
                  resetForm()
                }}
              >
                Cancelar
              </Button>
              <Button type="submit">
                {editingExpense ? 'Actualizar' : 'Registrar'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Layout>
  )
}
