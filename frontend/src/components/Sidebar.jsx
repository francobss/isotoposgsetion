import { NavLink } from 'react-router-dom'
import { Home, Users, DollarSign, Calendar, Settings, LogOut, UserCog, ClipboardCheck, TrendingDown } from 'lucide-react'
import { useAuthStore } from '../utils/authStore'
import { useNavigate } from 'react-router-dom'
import Avatar from './Avatar'
import './Sidebar.css'

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin'
  const isSuperAdmin = user?.role === 'super_admin'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const adminNavItems = [
    { to: '/admin/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/admin/players', icon: Users, label: 'Jugadores' },
    { to: '/admin/payments', icon: DollarSign, label: 'Ingresos' },
    { to: '/admin/expenses', icon: TrendingDown, label: 'Egresos' },
    { to: '/admin/events', icon: Calendar, label: 'Eventos' },
    { to: '/admin/attendance', icon: ClipboardCheck, label: 'Asistencias' },
  ]

  // Agregar "Usuarios" solo para super_admin
  if (isSuperAdmin) {
    adminNavItems.push({ to: '/admin/users', icon: UserCog, label: 'Usuarios' })
  }

  adminNavItems.push({ to: '/admin/settings', icon: Settings, label: 'Configuración' })

  const navItems = isAdmin ? adminNavItems : [
    { to: '/player/dashboard', icon: Home, label: 'Mi Panel' },
    { to: '/player/payments', icon: DollarSign, label: 'Mis Pagos' },
    { to: '/player/events', icon: Calendar, label: 'Eventos' },
  ]

  return (
    <>
      {/* Backdrop para mobile */}
      {isOpen && (
        <div 
          className="sidebar-backdrop"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-header">
          <img src="/src/assets/escudo_sf.png" alt="Isótopos FC" className="sidebar-logo" style={{ height: '32px', width: 'auto' }} />
          <div className="sidebar-brand">
            <span className="sidebar-brand-name">Isótopos FC</span>
            <span className="sidebar-brand-subtitle">Gestión del Equipo</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(item => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => 
                  `sidebar-nav-item ${isActive ? 'sidebar-nav-item-active' : ''}`
                }
                onClick={onClose}
              >
                <Icon size={20} className="sidebar-nav-icon" />
                <span className="sidebar-nav-label">{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <Avatar 
              name={user?.username || 'Usuario'} 
              size="md"
            />
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">
                {user?.username || 'Usuario'}
              </span>
              <span className="sidebar-user-role">
                {isAdmin ? 'Administrador' : 'Jugador'}
              </span>
            </div>
          </div>

          <button 
            className="sidebar-logout-btn"
            onClick={handleLogout}
            title="Cerrar Sesión"
          >
            <LogOut size={20} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>
    </>
  )
}
