import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './utils/authStore'
import Login from './pages/Login'
import DashboardAdmin from './pages/DashboardAdmin'
import DashboardPlayer from './pages/DashboardPlayer'
import PlayerPayments from './pages/PlayerPayments'
import PlayerSettings from './pages/PlayerSettings'
import Players from './pages/Players'
import Payments from './pages/Payments'
import Events from './pages/Events'
import EventAttendance from './pages/EventAttendance'
import Expenses from './pages/Expenses'
import Settings from './pages/Settings'
import Users from './pages/Users'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><DashboardAdmin /></ProtectedRoute>} />
        <Route path="/admin/players" element={<ProtectedRoute role="admin"><Players /></ProtectedRoute>} />
        <Route path="/admin/payments" element={<ProtectedRoute role="admin"><Payments /></ProtectedRoute>} />
        <Route path="/admin/expenses" element={<ProtectedRoute role="admin"><Expenses /></ProtectedRoute>} />
        <Route path="/admin/events" element={<ProtectedRoute role="admin"><Events /></ProtectedRoute>} />
        <Route path="/admin/attendance" element={<ProtectedRoute role="admin"><EventAttendance /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute role="super_admin"><Users /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute role="admin"><Settings /></ProtectedRoute>} />
        <Route path="/player/dashboard" element={<ProtectedRoute role="jugador"><DashboardPlayer /></ProtectedRoute>} />
        <Route path="/player/payments"  element={<ProtectedRoute role="jugador"><PlayerPayments /></ProtectedRoute>} />
        <Route path="/player/events"    element={<ProtectedRoute role="jugador"><Events /></ProtectedRoute>} />
        <Route path="/player/settings"  element={<ProtectedRoute role="jugador"><PlayerSettings /></ProtectedRoute>} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

function ProtectedRoute({ children, role }) {
  const { user, token } = useAuthStore()
  
  if (!token) {
    return <Navigate to="/login" replace />
  }
  
  if (role && user?.role !== role && user?.role !== 'super_admin') {
    return <Navigate to="/login" replace />
  }
  
  return children
}

export default App
