import { useState, useEffect } from 'react'
import { User, Lock, CheckCircle, AlertCircle } from 'lucide-react'
import { useAuthStore } from '../utils/authStore'
import api from '../utils/api'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Button from '../components/Button'
import Avatar from '../components/Avatar'
import Loading from '../components/Loading'
import '../styles/Settings.css'

export default function PlayerSettings() {
  const user = useAuthStore(state => state.user)
  const [activeSection, setActiveSection] = useState('profile')
  const [loading, setLoading]             = useState(true)

  // ── Perfil ────────────────────────────────────────────────────
  const [profile, setProfile]     = useState(null)
  const [profileMsg, setProfileMsg] = useState(null)  // { type: 'success'|'error', text }
  const [savingProfile, setSavingProfile] = useState(false)

  // ── Contraseña ────────────────────────────────────────────────
  const [pwForm, setPwForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: ''
  })
  const [pwMsg, setPwMsg]       = useState(null)
  const [savingPw, setSavingPw] = useState(false)

  useEffect(() => {
    api.get('/players/me')
      .then(res => setProfile(res.data))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false))
  }, [])

  // ── Guardar perfil ────────────────────────────────────────────
  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    setProfileMsg(null)
    try {
      await api.put(`/players/${profile.player_id}`, {
        first_name:    profile.first_name,
        last_name:     profile.last_name,
        phone:         profile.phone,
        position:      profile.position,
        jersey_number: profile.jersey_number,
      })
      setProfileMsg({ type: 'success', text: 'Perfil actualizado correctamente' })
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.error || 'Error al guardar' })
    } finally {
      setSavingProfile(false)
    }
  }

  // ── Cambiar contraseña ────────────────────────────────────────
  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPwMsg(null)
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: 'error', text: 'Las contraseñas nuevas no coinciden' })
      return
    }
    if (pwForm.newPassword.length < 4) {
      setPwMsg({ type: 'error', text: 'La contraseña debe tener al menos 4 caracteres' })
      return
    }
    setSavingPw(true)
    try {
      await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword:     pwForm.newPassword,
      })
      setPwMsg({ type: 'success', text: 'Contraseña actualizada correctamente' })
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPwMsg({ type: 'error', text: err.response?.data?.error || 'Error al cambiar contraseña' })
    } finally {
      setSavingPw(false)
    }
  }

  if (loading) return <Layout><Loading message="Cargando configuración..." /></Layout>

  const fullName = profile ? `${profile.first_name} ${profile.last_name}`.trim() : user?.username

  return (
    <Layout>
      <div className="settings-page">
        <div className="settings-header">
          <h1>Configuración</h1>
          <p className="text-muted">Administrá tu perfil y seguridad</p>
        </div>

        <div className="settings-layout">
          {/* Nav lateral */}
          <nav className="settings-nav">
            <button
              className={`settings-nav-item ${activeSection === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveSection('profile')}
            >
              <User size={20} />
              <span>Perfil</span>
            </button>
            <button
              className={`settings-nav-item ${activeSection === 'security' ? 'active' : ''}`}
              onClick={() => setActiveSection('security')}
            >
              <Lock size={20} />
              <span>Seguridad</span>
            </button>
          </nav>

          <div className="settings-content">

            {/* ── SECCIÓN PERFIL ── */}
            {activeSection === 'profile' && (
              <div className="settings-section">
                <Card>
                  <h2 className="section-title">Información Personal</h2>
                  <p className="section-description">Actualizá tus datos personales</p>

                  <div className="avatar-upload" style={{ marginBottom: '1.5rem' }}>
                    <Avatar name={fullName || 'J'} size="xl" />
                    <div className="avatar-upload-info">
                      <p style={{ fontWeight: 600, color: 'var(--gray-900)', margin: 0 }}>{fullName}</p>
                      <p className="text-muted" style={{ margin: 0 }}>@{user?.username}</p>
                    </div>
                  </div>

                  {profileMsg && (
                    <div className={`settings-alert ${profileMsg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                      {profileMsg.type === 'success'
                        ? <CheckCircle size={16} />
                        : <AlertCircle size={16} />}
                      {profileMsg.text}
                    </div>
                  )}

                  {profile ? (
                    <form onSubmit={handleSaveProfile} className="settings-form">
                      <div className="form-row">
                        <div className="form-group">
                          <label>Nombre</label>
                          <input
                            type="text"
                            className="form-input"
                            value={profile.first_name || ''}
                            onChange={e => setProfile(p => ({ ...p, first_name: e.target.value }))}
                            placeholder="Tu nombre"
                          />
                        </div>
                        <div className="form-group">
                          <label>Apellido</label>
                          <input
                            type="text"
                            className="form-input"
                            value={profile.last_name || ''}
                            onChange={e => setProfile(p => ({ ...p, last_name: e.target.value }))}
                            placeholder="Tu apellido"
                          />
                        </div>
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label>Posición</label>
                          <select
                            className="form-input"
                            value={profile.position || ''}
                            onChange={e => setProfile(p => ({ ...p, position: e.target.value }))}
                          >
                            <option value="">Sin posición</option>
                            <option value="Arquero">Arquero</option>
                            <option value="Defensor">Defensor</option>
                            <option value="Mediocampista">Mediocampista</option>
                            <option value="Delantero">Delantero</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Número de camiseta</label>
                          <input
                            type="number"
                            className="form-input"
                            value={profile.jersey_number || ''}
                            onChange={e => setProfile(p => ({ ...p, jersey_number: e.target.value }))}
                            placeholder="Ej. 10"
                            min="1"
                            max="99"
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label>Teléfono</label>
                        <input
                          type="tel"
                          className="form-input"
                          value={profile.phone || ''}
                          onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
                          placeholder="Ej. +54 9 11 1234-5678"
                        />
                      </div>

                      <div className="form-actions">
                        <Button type="submit" variant="primary" disabled={savingProfile}>
                          {savingProfile ? 'Guardando...' : 'Guardar Cambios'}
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <p className="text-muted">No se encontró información de perfil.</p>
                  )}
                </Card>
              </div>
            )}

            {/* ── SECCIÓN SEGURIDAD ── */}
            {activeSection === 'security' && (
              <div className="settings-section">
                <Card>
                  <h2 className="section-title">Cambiar Contraseña</h2>
                  <p className="section-description">
                    Usá una contraseña segura que no uses en otro lugar
                  </p>

                  {pwMsg && (
                    <div className={`settings-alert ${pwMsg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                      {pwMsg.type === 'success'
                        ? <CheckCircle size={16} />
                        : <AlertCircle size={16} />}
                      {pwMsg.text}
                    </div>
                  )}

                  <form onSubmit={handleChangePassword} className="settings-form">
                    <div className="form-group">
                      <label><Lock size={14} /> Contraseña actual</label>
                      <input
                        type="password"
                        className="form-input"
                        value={pwForm.currentPassword}
                        onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
                        placeholder="••••••••"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label><Lock size={14} /> Nueva contraseña</label>
                      <input
                        type="password"
                        className="form-input"
                        value={pwForm.newPassword}
                        onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
                        placeholder="••••••••"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label><Lock size={14} /> Confirmar nueva contraseña</label>
                      <input
                        type="password"
                        className="form-input"
                        value={pwForm.confirmPassword}
                        onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))}
                        placeholder="••••••••"
                        required
                      />
                    </div>
                    <div className="form-actions">
                      <Button type="submit" variant="primary" disabled={savingPw}>
                        {savingPw ? 'Actualizando...' : 'Cambiar Contraseña'}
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
