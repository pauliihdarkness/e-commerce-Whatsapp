import React from 'react'
import './SuspendedScreen.css'

export default function SuspendedScreen({ businessName }) {
    return (
        <div className="suspended-container">
            <div className="suspended-content">
                <div className="suspended-icon">⚠️</div>
                <h1 className="suspended-title">Servicio Temporalmente Suspendido</h1>
                <p className="suspended-message">
                    El catálogo de <strong>{businessName || 'este negocio'}</strong> no se encuentra disponible en este momento.
                </p>
                <div className="suspended-divider"></div>
                <p className="suspended-footer">
                    Si eres el dueño, por favor contacta al soporte técnico para regularizar tu situación.
                </p>
            </div>
        </div>
    )
}
