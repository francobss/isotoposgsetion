import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../utils/authStore'
import api from '../utils/api'
import Button from '../components/Button'
import Logo from '../assets/logo isotopos.jpg'
import '../styles/Login.css'

export default function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const setAuth = useAuthStore(state => state.setAuth)
  const navigate = useNavigate()

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data } = await api.post('/auth/login', {
        username: formData.username,
        password: formData.password
      })
      setAuth(data.user, data.token)
      
      if (data.user.role === 'jugador') {
        navigate('/player/dashboard')
      } else {
        navigate('/admin/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-background" />
      
      <div className="login-card">
        <div className="login-header">
          <img src={Logo} alt="Isótopos" className="login-logo" />
          <h1 className="login-title">Isótopos</h1>
          <p className="login-subtitle">Gestión del Equipo</p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username" className="form-label">Usuario</label>
            <input
              id="username"
              type="text"
              name="username"
              className="form-input"
              placeholder="jperez"
              value={formData.username}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password" className="form-label">Contraseña</label>
            <input
              id="password"
              type="password"
              name="password"
              className="form-input"
              placeholder="Últimos 4 dígitos del DNI"
              value={formData.password}
              onChange={handleInputChange}
              required
            />
            <small style={{ display: 'block', marginTop: '0.5rem', color: 'var(--gray-600)', fontSize: '0.875rem' }}>
              Ingresa tu usuario (ej: jperez) y los últimos 4 dígitos de tu DNI
            </small>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <Button 
            type="submit" 
            variant="primary" 
            size="lg"
            fullWidth
            loading={loading}
          >
            Ingresar
          </Button>
        </form>

        <div className="login-footer">
          <p>Contacta al administrador si necesitas ayuda</p>
        </div>
      </div>
    </div>
  )
}
