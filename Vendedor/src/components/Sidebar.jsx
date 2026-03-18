import { NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import './Sidebar.css'

function Sidebar({ open = true, onClose = () => {} }) {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <>
      <aside className={`sidebar ${open ? 'open' : 'closed'}`}>
        <nav className="sidebar-nav">
          <NavLink to="/" end className={({isActive}) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            Inicio
          </NavLink>
          <NavLink to="/productos" className={({isActive}) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            Productos
          </NavLink>
          <NavLink to="/categorias" className={({isActive}) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            Categorías
          </NavLink>
          <NavLink to="/hero-slider" className={({isActive}) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            Hero Slider
          </NavLink>
          <NavLink to="/variantes" className={({isActive}) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            Variantes
          </NavLink>
          <NavLink to="/precios" className={({isActive}) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            Precios
          </NavLink>
        </nav>
      </aside>
      {open && isMobile && <div className="sidebar-overlay" onClick={onClose}></div>}
    </>
  )
}

export default Sidebar
