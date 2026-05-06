import { useEffect, useState } from 'react'
import { Plus, Search, Edit, CheckCircle, Copy, AlertCircle, UserX } from 'lucide-react'
import api from '../utils/api'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import Avatar from '../components/Avatar'
import Loading from '../components/Loading'
import Modal from '../components/Modal'
import PlayerForm from '../components/PlayerForm'
import '../styles/Players.css'

const POSITIONS = ['Arquero', 'Defensor', 'Lateral', 'Volante', 'Mediocampista', 'Delantero', 'Extremo']

export default function Players() {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  // Modal crear
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [createSuccess, setCreateSuccess] = useState(null)

  // Modal editar
  const [showEditModal, setShowEditModal] = useState(false)
  const [editPlayer, setEditPlayer] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState(null)

  // Modal dar de baja
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)
  const [deactivatePlayer, setDeactivatePlayer] = useState(null)
  const [deactivateLoading, setDeactivateLoading] = useState(false)

  useEffect(() => {
    fetchPlayers()
  }, [])

  const fetchPlayers = async () => {
    try {
      setLoading(true)
      setError(null)
      const { data } = await api.get('/players')
      setPlayers(data)
    } catch (err) {
      console.error('Error fetching players:', err)
      setError(err.response?.data?.error || 'Error al cargar jugadores')
    } finally {
      setLoading(false)
    }
  }

  // â”€â”€ Crear jugador â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleCreatePlayer = async (formData) => {
    try {
      setCreateLoading(true)
      const { data } = await api.post('/players', formData)
      setCreateSuccess({ message: data.message, credentials: data.credentials })
      await fetchPlayers()
      setTimeout(() => {
        setShowCreateModal(false)
        setCreateSuccess(null)
      }, 4000)
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al crear jugador'
      if (msg.includes('camiseta') || msg.includes('jersey')) {
        alert('⚠️ Este número de camiseta ya está en uso.')
      } else {
        alert(`❌ ${msg}`)
      }
    } finally {
      setCreateLoading(false)
    }
  }

  // â”€â”€ Editar jugador â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const openEditModal = (player) => {
    setEditPlayer(player)
    setEditForm({
      first_name:    player.first_name    || '',
      last_name:     player.last_name     || '',
      phone:         player.phone         || '',
      position:      player.position      || '',
      jersey_number: player.jersey_number || '',
      birth_date:    player.birth_date ? player.birth_date.split('T')[0] : '',
    })
    setEditError(null)
    setShowEditModal(true)
  }

  const handleEditChange = (e) => {
    setEditForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleEditSave = async () => {
    if (!editForm.first_name.trim() || !editForm.last_name.trim()) {
      setEditError('Nombre y apellido son obligatorios')
      return
    }
    try {
      setEditLoading(true)
      setEditError(null)
      const payload = {
        first_name:    editForm.first_name.trim(),
        last_name:     editForm.last_name.trim(),
        phone:         editForm.phone.trim()         || null,
        position:      editForm.position.trim()      || null,
        jersey_number: editForm.jersey_number !== '' ? Number(editForm.jersey_number) : null,
        birth_date:    editForm.birth_date            || null,
      }
      const { data } = await api.put(`/players/${editPlayer.id}`, payload)
      // Actualizar lista local
      setPlayers(prev => prev.map(p => p.id === editPlayer.id ? { ...p, ...data.player } : p))
      setShowEditModal(false)
    } catch (err) {
      setEditError(err.response?.data?.error || 'Error al guardar cambios')
    } finally {
      setEditLoading(false)
    }
  }

  // â”€â”€ Dar de baja â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const openDeactivateModal = (player) => {
    setDeactivatePlayer(player)
    setShowDeactivateModal(true)
  }

  const handleDeactivate = async () => {
    try {
      setDeactivateLoading(true)
      await api.put(`/players/${deactivatePlayer.id}/deactivate`)
      setShowDeactivateModal(false)
      // Sacar de la lista (ya no aparece como activo)
      setPlayers(prev => prev.filter(p => p.id !== deactivatePlayer.id))
    } catch (err) {
      alert(`âŒ ${err.response?.data?.error || 'Error al dar de baja'}`)
    } finally {
      setDeactivateLoading(false)
    }
  }

  const handleCopyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
      .then(() => alert('âœ… Copiado al portapapeles'))
      .catch(() => alert('âŒ Error al copiar'))
  }

  const filteredPlayers = players.filter(player => {
    const fullName = `${player.first_name} ${player.last_name}`.toLowerCase()
    const username = player.username?.toLowerCase() || ''
    const dni = player.dni?.toLowerCase() || ''
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      username.includes(searchTerm.toLowerCase()) ||
      dni.includes(searchTerm.toLowerCase())
    )
  })

  const getStatusVariant = (statusName) => {
    if (!statusName) return 'secondary'
    const s = statusName.toLowerCase()
    if (s.includes('al_dia') || s.includes('al dia')) return 'success'
    if (s.includes('pendiente')) return 'warning'
    if (s.includes('moroso')) return 'error'
    return 'secondary'
  }

  const getStatusLabel = (statusName) => {
    if (!statusName) return 'Sin estado'
    const s = statusName.toLowerCase()
    if (s.includes('al_dia') || s.includes('al dia')) return 'Al día'
    if (s.includes('pendiente')) return 'Pendiente'
    if (s.includes('moroso')) return 'Moroso'
    return statusName
  }

  if (loading) return <Layout><Loading message="Cargando jugadores..." /></Layout>

  if (error) {
    return (
      <Layout>
        <div className="error-state">
          <div className="error-state-title">Error</div>
          <div className="error-state-message">{error}</div>
          <Button onClick={fetchPlayers} variant="primary" size="sm">Reintentar</Button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="players-page">
        {/* Header */}
        <div className="players-header">
          <div>
            <h1>Jugadores</h1>
            <p className="text-muted">
              {players.length} jugador{players.length !== 1 ? 'es' : ''} registrado{players.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Button variant="primary" icon={<Plus size={18} />} onClick={() => setShowCreateModal(true)}>
            Nuevo Jugador
          </Button>
        </div>

        {/* Search Bar */}
        <div className="players-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por nombre, usuario o DNI..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        {/* Players Table */}
        <Card noPadding>
          <div className="table-container">
            <table className="players-table">
              <thead>
                <tr>
                  <th>Jugador</th>
                  <th>Usuario</th>
                  <th>DNI</th>
                  <th>Posición</th>
                  <th>Número</th>
                  <th>Estado de Pago</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlayers.map(player => (
                  <tr key={player.id}>
                    <td>
                      <div className="player-cell">
                        <Avatar name={`${player.first_name} ${player.last_name}`} size="sm" />
                        <div className="player-info">
                          <div className="player-name">{player.first_name} {player.last_name}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code className="username-code">
                        {player.username || '-'}
                      </code>
                    </td>
                    <td>{player.dni || '-'}</td>
                    <td>{player.position || '-'}</td>
                    <td>
                      {player.jersey_number ? <span className="jersey-number">#{player.jersey_number}</span> : '-'}
                    </td>
                    <td>
                      <Badge variant={getStatusVariant(player.status_name)} size="sm">
                        {getStatusLabel(player.status_name)}
                      </Badge>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="action-btn"
                          title="Editar jugador"
                          onClick={() => openEditModal(player)}
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          className="action-btn action-btn-danger"
                          title="Dar de baja"
                          onClick={() => openDeactivateModal(player)}
                        >
                          <UserX size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredPlayers.length === 0 && (
            <div className="empty-state">
              <Search size={48} />
              <h3>No se encontraron jugadores</h3>
              <p>{searchTerm ? 'Intenta con otros términos de búsqueda' : 'Agrega el primer jugador del equipo'}</p>
              {!searchTerm && (
                <Button variant="primary" icon={<Plus size={18} />} onClick={() => setShowCreateModal(true)}>
                  Nuevo Jugador
                </Button>
              )}
            </div>
          )}
        </Card>

        {/* â”€â”€ Modal crear jugador â”€â”€ */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => { if (!createLoading) { setShowCreateModal(false); setCreateSuccess(null) } }}
          title="Crear Nuevo Jugador"
          closeOnBackdrop={!createLoading}
          closeOnEsc={!createLoading}
        >
          {createSuccess ? (
            <div className="success-container">
              <div className="success-icon"><CheckCircle size={64} /></div>
              <h3 className="success-title">¡Jugador creado correctamente!</h3>
              <div className="credentials-box">
                <h4 className="credentials-title">🔑 Credenciales de Acceso</h4>
                <div className="credential-item">
                  <label>Usuario:</label>
                  <div className="credential-value-group">
                    <code className="credential-value">{createSuccess.credentials.username}</code>
                    <button className="copy-btn" onClick={() => handleCopyToClipboard(createSuccess.credentials.username)} title="Copiar usuario">
                      <Copy size={16} />
                    </button>
                  </div>
                </div>
                <div className="credential-item">
                  <label>Contraseña:</label>
                  <div className="credential-value-group">
                    <code className="credential-value">{createSuccess.credentials.password}</code>
                    <button className="copy-btn" onClick={() => handleCopyToClipboard(createSuccess.credentials.password)} title="Copiar contraseña">
                      <Copy size={16} />
                    </button>
                  </div>
                </div>
                <div className="credentials-note">
                  <AlertCircle size={16} />
                  <p>{createSuccess.credentials.message}</p>
                </div>
              </div>
              <p className="success-footer">Esta ventana se cerrará automáticamente en unos segundos...</p>
            </div>
          ) : (
            <PlayerForm
              onSubmit={handleCreatePlayer}
              onCancel={() => setShowCreateModal(false)}
              loading={createLoading}
            />
          )}
        </Modal>

        {/* â”€â”€ Modal editar jugador â”€â”€ */}
        <Modal
          isOpen={showEditModal}
          onClose={() => { if (!editLoading) setShowEditModal(false) }}
          title={editPlayer ? `Editar â€” ${editPlayer.first_name} ${editPlayer.last_name}` : 'Editar Jugador'}
          closeOnBackdrop={!editLoading}
          closeOnEsc={!editLoading}
        >
          {editPlayer && (
            <div className="edit-form">
              {editError && <div className="edit-error">{editError}</div>}

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Nombre *</label>
                  <input
                    className="form-input"
                    name="first_name"
                    value={editForm.first_name}
                    onChange={handleEditChange}
                    disabled={editLoading}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Apellido *</label>
                  <input
                    className="form-input"
                    name="last_name"
                    value={editForm.last_name}
                    onChange={handleEditChange}
                    disabled={editLoading}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Posición</label>
                  <select
                    className="form-select"
                    name="position"
                    value={editForm.position}
                    onChange={handleEditChange}
                    disabled={editLoading}
                  >
                    <option value="">Sin posición</option>
                    {POSITIONS.map(p => (
                      <option key={p} value={p.toLowerCase()}>{p}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">NÂ° Camiseta</label>
                  <input
                    className="form-input"
                    name="jersey_number"
                    type="number"
                    min="1"
                    max="99"
                    value={editForm.jersey_number}
                    onChange={handleEditChange}
                    disabled={editLoading}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Teléfono</label>
                  <input
                    className="form-input"
                    name="phone"
                    value={editForm.phone}
                    onChange={handleEditChange}
                    disabled={editLoading}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Fecha de nacimiento</label>
                  <input
                    className="form-input"
                    name="birth_date"
                    type="date"
                    value={editForm.birth_date}
                    onChange={handleEditChange}
                    disabled={editLoading}
                  />
                </div>
              </div>

              <div className="form-actions">
                <Button variant="ghost" onClick={() => setShowEditModal(false)} disabled={editLoading}>
                  Cancelar
                </Button>
                <Button variant="primary" onClick={handleEditSave} disabled={editLoading}>
                  {editLoading ? 'Guardando...' : 'Guardar cambios'}
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* â”€â”€ Modal confirmar dar de baja â”€â”€ */}
        <Modal
          isOpen={showDeactivateModal}
          onClose={() => { if (!deactivateLoading) setShowDeactivateModal(false) }}
          title="Dar de baja al jugador"
          closeOnBackdrop={!deactivateLoading}
          closeOnEsc={!deactivateLoading}
        >
          {deactivatePlayer && (
            <div className="deactivate-confirm">
              <div className="deactivate-icon">
                <UserX size={48} />
              </div>
              <p className="deactivate-name">
                {deactivatePlayer.first_name} {deactivatePlayer.last_name}
              </p>
              <p className="deactivate-desc">
                El jugador perderá el acceso al sistema pero sus registros (pagos, eventos, historial) se conservarán en la base de datos.
              </p>
              <div className="form-actions">
                <Button variant="ghost" onClick={() => setShowDeactivateModal(false)} disabled={deactivateLoading}>
                  Cancelar
                </Button>
                <Button variant="danger" onClick={handleDeactivate} disabled={deactivateLoading}>
                  {deactivateLoading ? 'Procesando...' : 'Dar de baja'}
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </Layout>
  )
}
