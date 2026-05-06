import { useEffect, useState } from 'react'
import { Eye, EyeOff, Edit, Save, X } from 'lucide-react'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import Loading from '../components/Loading'
import Modal from '../components/Modal'
import api from '../utils/api'
import '../styles/Users.css'

export default function Users() {
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showPasswords, setShowPasswords] = useState({})
  const [editingUser, setEditingUser] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '', role_id: '', is_active: true })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchUsers()
    fetchRoles()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get('/users')
      setUsers(response.data)
    } catch (err) {
      setError('Error al cargar usuarios')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchRoles = async () => {
    try {
      const response = await api.get('/users/roles')
      setRoles(response.data)
    } catch (err) {
      console.error('Error al cargar roles:', err)
    }
  }

  const togglePasswordVisibility = (userId) => {
    setShowPasswords(prev => ({ ...prev, [userId]: !prev[userId] }))
  }

  const openEditModal = (user) => {
    setEditingUser(user)
    setFormData({
      email: user.email || '',
      password: '',
      role_id: user.role_id,
      is_active: user.is_active
    })
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingUser(null)
    setFormData({ email: '', password: '', role_id: '', is_active: true })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      const payload = {}
      
      if (formData.email !== editingUser.email) {
        payload.email = formData.email || null
      }
      
      if (formData.password) {
        payload.password = formData.password
      }
      
      if (formData.role_id !== editingUser.role_id) {
        payload.role_id = formData.role_id
      }
      
      if (formData.is_active !== editingUser.is_active) {
        payload.is_active = formData.is_active
      }

      await api.put(`/users/${editingUser.id}`, payload)
      await fetchUsers()
      closeModal()
    } catch (err) {
      console.error('Error al actualizar usuario:', err)
      alert('Error al actualizar usuario')
    } finally {
      setSaving(false)
    }
  }

  const getRoleBadgeVariant = (roleName) => {
    if (roleName === 'super_admin') return 'error'
    if (roleName === 'admin') return 'warning'
    if (roleName === 'jugador') return 'info'
    return 'secondary'
  }

  if (loading) return <Layout><Loading message="Cargando usuarios..." /></Layout>

  if (error) {
    return (
      <Layout>
        <div className="error-state">
          <div className="error-state-title">Error</div>
          <div className="error-state-message">{error}</div>
          <Button onClick={fetchUsers} variant="primary" size="sm">Reintentar</Button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="users-page">
        <div className="page-header">
          <h1>Gestión de Usuarios</h1>
          <p className="page-subtitle">
            Administra usuarios, roles y permisos del sistema
          </p>
        </div>

        <Card noPadding>
          <div className="table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Contraseña</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Último ingreso</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>
                      <strong>{user.username}</strong>
                    </td>
                    <td>
                      {user.email || <span className="text-muted">Sin email</span>}
                    </td>
                    <td>
                      <div className="password-cell">
                        <code className="password-display">
                          {showPasswords[user.id] ? user.password : '••••••••'}
                        </code>
                        <button
                          className="icon-btn"
                          onClick={() => togglePasswordVisibility(user.id)}
                          title={showPasswords[user.id] ? 'Ocultar' : 'Mostrar'}
                        >
                          {showPasswords[user.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </td>
                    <td>
                      <Badge variant={getRoleBadgeVariant(user.role_name)} size="sm">
                        {user.role_name}
                      </Badge>
                    </td>
                    <td>
                      <Badge variant={user.is_active ? 'success' : 'error'} size="sm">
                        {user.is_active ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </td>
                    <td>
                      {user.last_login 
                        ? new Date(user.last_login).toLocaleDateString('es-AR')
                        : <span className="text-muted">Nunca</span>
                      }
                    </td>
                    <td>
                      <button
                        className="action-btn"
                        onClick={() => openEditModal(user)}
                        title="Editar usuario"
                      >
                        <Edit size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Modal
          isOpen={showModal}
          onClose={closeModal}
          title={`Editar Usuario: ${editingUser?.username}`}
          size="md"
        >
          <form onSubmit={handleSubmit} className="user-form">
            <div className="form-group">
              <label>Email para notificaciones</label>
              <input
                type="email"
                className="form-input"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="ejemplo@correo.com"
              />
              <small className="form-hint">Opcional. Se usará para enviar notificaciones.</small>
            </div>

            <div className="form-group">
              <label>Nueva contraseña</label>
              <input
                type="text"
                className="form-input"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Dejar vacío para no cambiar"
              />
              <small className="form-hint">Solo completar si deseas cambiar la contraseña.</small>
            </div>

            <div className="form-group">
              <label>Rol</label>
              <select
                className="form-select"
                value={formData.role_id}
                onChange={(e) => setFormData({ ...formData, role_id: parseInt(e.target.value) })}
                required
              >
                {roles.map(role => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                />
                <span>Usuario activo</span>
              </label>
              <small className="form-hint">
                Los usuarios inactivos no pueden iniciar sesión.
              </small>
            </div>

            <div className="modal-actions">
              <Button type="button" onClick={closeModal} variant="secondary" disabled={saving}>
                <X size={16} />
                Cancelar
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                <Save size={16} />
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Layout>
  )
}
