import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// icons
import { FiPackage, FiAlertCircle, FiInfo } from 'react-icons/fi'

import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [localError, setLocalError] = useState(null)
  const [isSignup, setIsSignup] = useState(false)

  const { login, signup, error: authError } = useAuth()
  const navigate = useNavigate()

  const displayError = localError || authError

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError(null)

    // Validaciones
    if (!email.trim()) {
      setLocalError('Por favor ingresa tu email')
      return
    }

    if (!password.trim()) {
      setLocalError('Por favor ingresa tu contraseña')
      return
    }

    if (password.length < 6) {
      setLocalError('La contraseña debe tener al menos 6 caracteres')
      return
    }

    try {
      setIsLoading(true)

      if (isSignup) {
        await signup(email, password)
        // Al crear cuenta vamos a rellenar el negocio
        navigate('/businesses/nuevo', { state: { email } })
      } else {
        await login(email, password)
        // Si el login es exitoso, redirige a productos
        navigate('/productos')
      }
    } catch (error) {
      console.error('Error de autenticación:', error)
      // El error ya está capturado en el contexto
    } finally {
      setIsLoading(false)
    }
  }

  const toggleMode = () => {
    setIsSignup(!isSignup)
    setLocalError(null)
    setEmail('')
    setPassword('')
  }

  return (
    <div className="login-container">
      <div className="login-wrapper">
        <div className="login-card">
          <div className="login-header">
            <h1><FiPackage style={{verticalAlign:'middle'}}/> Arneses Admin</h1>
            <p>{isSignup ? 'Crear Cuenta' : 'Iniciar Sesión'}</p>
          </div>

          {displayError && (
            <div className="error-message">
              <span><FiAlertCircle /></span>
              <p>{displayError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              className="btn-submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Cargando...
                </>
              ) : isSignup ? (
                'Crear Cuenta'
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>

          <div className="login-footer">
            <p>
              {isSignup ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}
              <button
                type="button"
                onClick={toggleMode}
                className="toggle-btn"
                disabled={isLoading}
              >
                {isSignup ? 'Inicia Sesión' : 'Regístrate'}
              </button>
            </p>
          </div>

          <div className="login-info">
            <p>
              <FiInfo /> <strong>Demo:</strong> Usa cualquier email y contraseña para crear una cuenta
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
