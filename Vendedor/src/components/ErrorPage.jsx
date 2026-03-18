import React from 'react'
import { useRouteError, useNavigate } from 'react-router-dom'
import { FiAlertTriangle, FiHome, FiRefreshCw } from 'react-icons/fi'

const ErrorPage = () => {
    const error = useRouteError()
    const navigate = useNavigate()
    console.error(error)

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            padding: '2rem',
            backgroundColor: 'var(--bg-main)',
            color: 'var(--text-main)',
            textAlign: 'center',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            <div style={{
                backgroundColor: 'var(--bg-card)',
                padding: '3rem',
                borderRadius: '1.5rem',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                border: '1px solid var(--border-color)',
                maxWidth: '500px',
                width: '100%'
            }}>
                <FiAlertTriangle size={64} color="#f59e0b" style={{ marginBottom: '1.5rem' }} />
                <h1 style={{ marginBottom: '1rem', fontSize: '1.875rem' }}>¡Ups! Algo salió mal</h1>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: '1.5' }}>
                    Lo sentimos, ha ocurrido un error inesperado en la aplicación.
                    Intentá recargar la página o volver al inicio.
                </p>

                <div style={{
                    padding: '1rem',
                    backgroundColor: 'rgba(0,0,0,0.1)',
                    borderRadius: '0.5rem',
                    marginBottom: '2rem',
                    fontSize: '0.875rem',
                    color: '#ef4444',
                    textAlign: 'left',
                    overflowX: 'auto'
                }}>
                    <code>{error.statusText || error.message}</code>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.75rem 1.5rem',
                            borderRadius: '0.75rem',
                            border: 'none',
                            backgroundColor: 'var(--primary-color)',
                            color: 'white',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'opacity 0.2s'
                        }}
                    >
                        <FiRefreshCw /> Recargar
                    </button>
                    <button
                        onClick={() => navigate('/')}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.75rem 1.5rem',
                            borderRadius: '0.75rem',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'transparent',
                            color: 'var(--text-main)',
                            fontWeight: '600',
                            cursor: 'pointer'
                        }}
                    >
                        <FiHome /> Ir al Inicio
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ErrorPage
