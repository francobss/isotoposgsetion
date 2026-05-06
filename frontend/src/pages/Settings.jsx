import { useState } from 'react'
import { User, Lock, Shield, Save } from 'lucide-react'
import { useAuthStore } from '../utils/authStore'
import api from '../utils/api'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import '../styles/Settings.css'

export default function Settings() {
  const { user, setAuth } = useAuthStore()
  const [activeSection, setActiveSection] = useState('profile')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  // Estados para perfil
  const [profileData, setProfileData] = useState({
    username: user?.username || '',
  })

  // Estados para contraseña
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  // Estados para equipo
  const [teamData, setTeamData] = useState({
    teamName: 'Isótopos FC',
    primaryColor: '#8B1538',
    secondaryColor: '#D4AF37',
  })

  const showMessage = (type, text) => {
    setMessage({ type, text })
    setTimeout(() => setMessage({ type: '', text: '' }), 5000)
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const response = await api.put('/auth/update-profile', {
        username: profileData.username
      })
      
      // Actualizar el usuario en el store
      setAuth({ ...user, username: profileData.username }, localStorage.getItem('token'))
      
      showMessage('success', 'Perfil actualizado correctamente')
    } catch (err) {
      showMessage('error', err.response?.data?.error || 'Error al actualizar perfil')
    } finally {
      setLoading(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showMessage('error', 'Las contraseñas no coinciden')
      return
    }

    if (passwordData.newPassword.length < 4) {
      showMessage('error', 'La contraseña debe tener al menos 4 caracteres')
      return
    }

    setLoading(true)
    
    try {
      await api.put('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      })
      
      showMessage('success', 'Contraseña actualizada correctamente')
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      showMessage('error', err.response?.data?.error || 'Error al cambiar contraseña')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateTeam = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      // TODO: Conectar con API cuando esté disponible
      showMessage('success', 'Configuración del equipo actualizada')
    } catch (err) {
      showMessage('error', 'Error al actualizar configuración del equipo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <div className="settings-page">
        <div className="settings-header">
          <h1>Configuración</h1>
          <p className="text-muted">Administra tu cuenta y configuración del equipo</p>
        </div>

        {message.text && (
          <div className={`settings-message ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="settings-layout">
          {/* Sidebar de navegación */}
          <nav className="settings-nav">
            <button
              className={`settings-nav-item ${activeSection === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveSection('profile')}
            >
              <User size={20} />
              <span>Perfil</span>
            </button>
            <button
              className={`settings-nav-item ${activeSection === 'team' ? 'active' : ''}`}
              onClick={() => setActiveSection('team')}
            >
              <Shield size={20} />
              <span>Equipo</span>
            </button>
          </nav>

          {/* Contenido */}
          <div className="settings-content">
            {/* Perfil del Usuario */}
            {activeSection === 'profile' && (
              <div className="settings-section">
                <Card>
                  <h2 className="section-title">Información del Perfil</h2>
                  <p className="section-description">
                    Actualiza tu nombre de usuario
                  </p>

                  <form onSubmit={handleUpdateProfile} className="settings-form">
                    <div className="form-group">
                      <label>
                        <User size={16} />
                        Nombre de Usuario
                      </label>
                      <input
                        type="text"
                        value={profileData.username}
                        onChange={(e) => setProfileData({ ...profileData, username: e.target.value })}
                        placeholder="usuario"
                        className="form-input"
                        required
                        minLength={2}
                      />
                      <small className="form-hint">
                        El nombre de usuario debe ser único y solo puede contener letras, números, puntos, guiones y guiones bajos.
                      </small>
                    </div>

                    <div className="form-actions">
                      <Button type="submit" variant="primary" disabled={loading} icon={<Save size={16} />}>
                        {loading ? 'Guardando...' : 'Guardar Cambios'}
                      </Button>
                    </div>
                  </form>
                </Card>

                <Card style={{ marginTop: '1.5rem' }}>
                  <h2 className="section-title">Cambiar Contraseña</h2>
                  <p className="section-description">
                    Actualiza tu contraseña para mantener tu cuenta segura
                  </p>

                  <form onSubmit={handleChangePassword} className="settings-form">
                    <div className="form-group">
                      <label>
                        <Lock size={16} />
                        Contraseña Actual
                      </label>
                      <input
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        className="form-input"
                        placeholder="••••••••"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        <Lock size={16} />
                        Nueva Contraseña
                      </label>
                      <input
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        className="form-input"
                        placeholder="••••••••"
                        required
                        minLength={4}
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        <Lock size={16} />
                        Confirmar Nueva Contraseña
                      </label>
                      <input
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        className="form-input"
                        placeholder="••••••••"
                        required
                        minLength={4}
                      />
                    </div>

                    <div className="form-actions">
                      <Button type="submit" variant="primary" disabled={loading} icon={<Lock size={16} />}>
                        {loading ? 'Cambiando...' : 'Cambiar Contraseña'}
                      </Button>
                    </div>
                  </form>
                </Card>
              </div>
            )}

            {/* Configuración del Equipo */}
            {activeSection === 'team' && (
              <div className="settings-section">
                <Card>
                  <h2 className="section-title">Información del Equipo</h2>
                  <p className="section-description">
                    Configuración general del equipo
                  </p>

                  <div className="team-info">
                    <div className="team-logo">
                      <img src="/src/assets/logo isotopos.jpg" alt="Isótopos FC" />
                    </div>
                    <div className="team-details">
                      <h3>{teamData.teamName}</h3>
                      <Badge variant="burgundy">Equipo Activo</Badge>
                    </div>
                  </div>

                  <form onSubmit={handleUpdateTeam} className="settings-form">
                    <div className="form-group">
                      <label>Nombre del Equipo</label>
                      <input
                        type="text"
                        value={teamData.teamName}
                        onChange={(e) => setTeamData({ ...teamData, teamName: e.target.value })}
                        className="form-input"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Color Principal</label>
                      <div className="color-picker">
                        <input 
                          type="color" 
                          value={teamData.primaryColor}
                          onChange={(e) => setTeamData({ ...teamData, primaryColor: e.target.value })}
                        />
                        <span>{teamData.primaryColor} - Vino Tinto</span>
                      </div>
                      <small className="form-hint">
                        Los colores son opcionales y se usan para personalizar la interfaz.
                      </small>
                    </div>

                    <div className="form-group">
                      <label>Color Secundario</label>
                      <div className="color-picker">
                        <input 
                          type="color" 
                          value={teamData.secondaryColor}
                          onChange={(e) => setTeamData({ ...teamData, secondaryColor: e.target.value })}
                        />
                        <span>{teamData.secondaryColor} - Dorado</span>
                      </div>
                    </div>

                    <div className="form-actions">
                      <Button type="submit" variant="primary" disabled={loading} icon={<Save size={16} />}>
                        {loading ? 'Guardando...' : 'Guardar Cambios'}
                      </Button>
                    </div>
                  </form>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
