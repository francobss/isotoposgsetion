import { useState } from 'react'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import '../styles/Layout.css'

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const closeSidebar = () => {
    setSidebarOpen(false)
  }

  return (
    <div className="app-container">
      <Navbar onMenuToggle={toggleSidebar} />
      
      <div className="app-body">
        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
        
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  )
}
