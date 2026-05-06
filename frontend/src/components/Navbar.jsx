import { useState } from 'react'
import { ChevronDown, Menu, X } from 'lucide-react'
import { useAuthStore } from '../utils/authStore'
import { useNavigate } from 'react-router-dom'
import Avatar from './Avatar'
import './Navbar.css'

export default function Navbar({ onMenuToggle }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const toggleMobileMenu = () => {
    setShowMobileMenu(!showMobileMenu)
    if (onMenuToggle) onMenuToggle()
  }

  return (
    <nav className="navbar">
      <div className="navbar-content">
        {/* Left Section */}
        <div className="navbar-left">
          <button 
            className="navbar-menu-btn"
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className="navbar-logo">
            <img src="/src/assets/logo isotopos.jpg" alt="Isótopos FC" style={{ height: '40px', width: 'auto' }} />
            <span className="navbar-logo-text">Isótopos FC</span>
          </div>
        </div>

        {/* Right Section */}
        <div className="navbar-right">
            <button 
              className="navbar-user-btn"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <Avatar 
                name={user?.username || 'Usuario'} 
                size="sm"
              />
              <div className="navbar-user-info">
                <span className="navbar-user-name">{user?.username || 'Usuario'}</span>
                <span className="navbar-user-role">
                  {user?.role === 'admin' ? 'Administrador' : 
                   user?.role === 'super_admin' ? 'Super Admin' : 'Jugador'}
                </span>
              </div>
              <ChevronDown size={16} className="navbar-user-chevron" />
            </button>

            {showUserMenu && (
              <>
                <div 
                  className="navbar-user-menu-backdrop"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="navbar-user-menu">
                  <div className="navbar-user-menu-header">
                    <div className="navbar-user-menu-name">{user?.username}</div>
                    <div className="navbar-user-menu-role">
                      {user?.role === 'admin' ? 'Administrador' : 
                       user?.role === 'super_admin' ? 'Super Admin' : 'Jugador'}
                    </div>
                  </div>
                  <div className="navbar-user-menu-divider" />
                  <button 
                    className="navbar-user-menu-item"
                    onClick={handleLogout}
                  >
                    Cerrar Sesión
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
    </nav>
  )
}
