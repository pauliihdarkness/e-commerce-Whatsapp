import React from 'react'
import { Link } from 'react-router-dom'
import './NotFound.css'

export default function NotFound() {
  return (
    <div className="not-found-container">
      <div className="not-found-content">
        <div className="error-code">404</div>
        <h1 className="error-title">Página no encontrada</h1>
        <p className="error-description">
          Lo sentimos, la página que buscas no existe o ha sido movida.
        </p>
        
        <div className="error-actions">
          <Link to="/" className="btn-primary">
            Volver al inicio
          </Link>
          <Link to="/productos" className="btn-secondary">
            Ver productos
          </Link>
        </div>

        <div className="error-icon">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <circle cx="100" cy="100" r="95" fill="none" stroke="currentColor" strokeWidth="2"/>
            <circle cx="70" cy="80" r="8" fill="currentColor"/>
            <circle cx="130" cy="80" r="8" fill="currentColor"/>
            <path d="M 70 130 Q 100 150 130 130" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/>
          </svg>
        </div>
      </div>
    </div>
  )
}
