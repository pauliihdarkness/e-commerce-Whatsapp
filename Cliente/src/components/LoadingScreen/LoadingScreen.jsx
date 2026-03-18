import React, { useEffect, useState } from 'react'
import './LoadingScreen.css'

export default function LoadingScreen() {
  const [showExitAnimation, setShowExitAnimation] = useState(false)

  useEffect(() => {
    // Iniciar animación de salida después de 1.5 segundos (antes de que se cierre)
    const timer = setTimeout(() => {
      setShowExitAnimation(true)
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className={`gothic-loading ${showExitAnimation ? 'exit-animation' : ''}`}>
      <div className="gothic-container">
        <div className={`logo-circle ${showExitAnimation ? 'logo-exit' : ''}`}>
          <img src="/Logo.png" alt="Aries Logo" className="gothic-logo" />
        </div>

        <div className={`gothic-text-group ${showExitAnimation ? 'text-exit' : ''}`}>
          <h1 className="gothic-title">ARIES</h1>
          <div className="gothic-divider"></div>
          <p className="gothic-subtitle">inicializando...</p>
        </div>

        <div className={`gothic-loader ${showExitAnimation ? 'loader-exit' : ''}`}>
          <div className="loader-line"></div>
          <div className="loader-line"></div>
          <div className="loader-line"></div>
        </div>
      </div>

      <div className="gothic-bg-elements">
        <div className="corner top-left"></div>
        <div className="corner top-right"></div>
        <div className="corner bottom-left"></div>
        <div className="corner bottom-right"></div>
        <div className="pulse-bg"></div>
      </div>
    </div>
  )
}
