import { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth'
import { getAuth } from 'firebase/auth'

// Crear contexto de autenticación
const AuthContext = createContext()

// Provider de autenticación
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [business, setBusiness] = useState(null) // negocio asociado al usuario
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const auth = getAuth()

  // Escuchar cambios de autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)

      // si hay usuario, cargar su negocio automáticamente
      if (currentUser) {
        try {
          const { getBusinessByOwner } = await import('../services/firestoreService')
          const biz = await getBusinessByOwner(currentUser.uid)
          setBusiness(biz)
        } catch (err) {
          console.error('No se pudo cargar negocio del usuario', err)
          setBusiness(null)
        }
      } else {
        setBusiness(null)
      }

      setLoading(false)
    })

    // Limpiar suscripción al desmontar
    return () => unsubscribe()
  }, [auth])

  // Función para registrarse
  const signup = async (email, password) => {
    try {
      setError(null)
      const result = await createUserWithEmailAndPassword(auth, email, password)
      setUser(result.user)
      return result.user
    } catch (err) {
      const errorMessage = mapAuthError(err.code)
      setError(errorMessage)
      throw err
    }
  }

  // Función para iniciar sesión
  const login = async (email, password) => {
    try {
      setError(null)
      const result = await signInWithEmailAndPassword(auth, email, password)
      setUser(result.user)
      return result.user
    } catch (err) {
      const errorMessage = mapAuthError(err.code)
      setError(errorMessage)
      throw err
    }
  }

  // Función para cerrar sesión
  const logout = async () => {
    try {
      setError(null)
      await signOut(auth)
      setUser(null)
    } catch (err) {
      setError(mapAuthError(err.code))
      throw err
    }
  }

  // Mapear errores de Firebase a mensajes en español
  const mapAuthError = (code) => {
    const errors = {
      'auth/email-already-in-use': 'El email ya está registrado',
      'auth/invalid-email': 'Email inválido',
      'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres',
      'auth/user-not-found': 'Usuario no encontrado',
      'auth/wrong-password': 'Contraseña incorrecta',
      'auth/too-many-login-attempts': 'Demasiados intentos de inicio de sesión',
      'auth/network-request-failed': 'Error de conexión de red',
      'auth/operation-not-allowed': 'Operación no permitida'
    }
    return errors[code] || 'Error de autenticación'
  }

  const value = {
    user,
    business,
    loading,
    error,
    signup,
    login,
    logout,
    updateBusinessContext: (newBizData) => setBusiness(prev => ({ ...prev, ...newBizData })),
    isAuthenticated: !!user
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hook para usar el contexto
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider')
  }
  return context
}

export default AuthContext
