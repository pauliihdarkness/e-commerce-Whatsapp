import { useLocation, useNavigate, Outlet, Link } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Sidebar from './components/Sidebar'
import { useState, useEffect } from 'react'

// icons
import { FiMenu, FiUser, FiChevronDown, FiSettings, FiLogOut, FiPackage } from 'react-icons/fi'

import './App.css'

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  // Determinar si estamos en productos o precios para marcar el nav activo
  const isProductsPage = location.pathname === '/' || location.pathname === '/productos'
  const isPricesPage = location.pathname === '/precios'

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    }
  }

  // Función para obtener el título dinámico según la ruta
  const getPageContext = () => {
    const path = location.pathname
    if (path === '/' || path === '/productos') return { title: 'Productos', subtitle: 'Gestión de catálogo' }
    if (path === '/productos/nuevo') return { title: 'Nuevo Producto', subtitle: 'Cargar un nuevo ítem al catálogo' }
    if (path.includes('/editar')) return { title: 'Editar Producto', subtitle: 'Modificar información existente' }
    if (path.includes('/preview')) return { title: 'Vista Previa', subtitle: 'Cómo verán los clientes este producto' }
    if (path === '/categorias') return { title: 'Categorías', subtitle: 'Organizar jerarquía de productos' }
    if (path === '/variantes') return { title: 'Variantes', subtitle: 'Gestionar colores, talles y materiales' }
    if (path === '/precios') return { title: 'Actualizar Precios', subtitle: 'Ajustes masivos de valores' }
    if (path === '/perfil/editar') return { title: 'Mi Perfil', subtitle: 'Información de cuenta' }
    if (path === '/configuracion') return { title: 'Configuración', subtitle: 'Preferencias del sistema' }
    return { title: 'Panel de Control', subtitle: 'Administración' }
  }

  const { title, subtitle } = getPageContext()

  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 768)
  const toggleSidebar = () => setSidebarOpen(v => !v)

  // new state to control profile menu dropdown
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const toggleProfileMenu = () => setProfileMenuOpen(v => !v)

  // close dropdown when clicking outside or on navigation
  useEffect(() => {
    const handleClick = e => {
      if (!e.target.closest('.header-user')) {
        setProfileMenuOpen(false)
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  // optional: automatically close drawer after navigation when mobile
  // (resize logic removed so collapse state persists on desktop)

  useEffect(() => {
    // close drawer after route change if mobile
    if (window.innerWidth <= 768) setSidebarOpen(false)
  }, [location.pathname])

  return (
    <div className={`app-container ${sidebarOpen ? '' : 'sidebar-closed'}`}>
      <header className="app-header">
        <div className="header-content">
          <button className="btn-hamburger" onClick={toggleSidebar}><FiMenu size={20} /></button>
          <div className="header-title">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="header-user">
            {/* profile menu simplified */}
            <button className="btn-profile-menu simplified" onClick={toggleProfileMenu} title={user?.email}>
              <div className="user-avatar">
                {user?.email?.charAt(0).toUpperCase() || <FiUser />}
              </div>
              <FiChevronDown />
            </button>
            {profileMenuOpen && (
              <div className="profile-dropdown">
                <Link to="/perfil/editar" className="dropdown-link" onClick={() => setProfileMenuOpen(false)}>
                  <FiUser /> Ver Perfil
                </Link>
                <Link to="/configuracion" className="dropdown-link" onClick={() => setProfileMenuOpen(false)}>
                  <FiSettings /> Configuración
                </Link>
                <button className="dropdown-link danger" onClick={handleLogout}>
                  <FiLogOut /> Cerrar Sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="app-main">
        <Outlet />
      </main>

      <footer className="app-footer">
        <p>&copy; 2026 Administración de Catálogo</p>
      </footer>
    </div>
  )
}

export default App
