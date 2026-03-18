import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { createBusiness } from '../services/firestoreService'
import { useAuth } from '../context/AuthContext'
import './BusinessCreate.css'

export default function BusinessCreate() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const { state } = useLocation()

    const [form, setForm] = useState({
        name: '',
        slug: '',
        logo: '',
        description: '',
        whatsapp: '',
        instagram: '',
        email: state?.email || '',
        password: '',
        primaryColor: '#000000',
        secondaryColor: '#ffffff'
    })
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)

        if (!user) {
            setError('Debes iniciar sesión para crear un negocio.')
            return
        }

        try {
            setLoading(true)
            const businessData = {
                name: form.name,
                slug: (form.slug || form.name.toLowerCase().replace(/\s+/g, '-')).toLowerCase(),
                logo: form.logo,
                description: form.description,
                contact: {
                    whatsapp: form.whatsapp,
                    instagram: form.instagram,
                    email: form.email
                },
                theme: {
                    primaryColor: form.primaryColor,
                    secondaryColor: form.secondaryColor
                },
                ownerId: user.uid
            }

            // credenciales separadas
            const credentials = {
                email: form.email,
                passwordHash: form.password // idealmente hasheada en el servidor
            }

            await createBusiness(businessData, credentials)
            navigate('/')
        } catch (err) {
            console.error(err)
            setError('Error al crear el negocio.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="business-create">
            <h2>Nuevo negocio</h2>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleSubmit}>
                <label>
                    Nombre
                    <input name="name" value={form.name} onChange={handleChange} required />
                </label>
                <label>
                    Slug (opcional)
                    <input name="slug" value={form.slug} onChange={handleChange} />
                </label>
                <label>
                    Logo URL
                    <input name="logo" value={form.logo} onChange={handleChange} />
                </label>
                <label>
                    Descripción
                    <textarea name="description" value={form.description} onChange={handleChange} />
                </label>
                <fieldset>
                    <legend>Contacto</legend>
                    <label>
                        WhatsApp
                        <input name="whatsapp" value={form.whatsapp} onChange={handleChange} />
                    </label>
                    <label>
                        Instagram
                        <input name="instagram" value={form.instagram} onChange={handleChange} />
                    </label>
                    <label>
                        Email
                        <input type="email" name="email" value={form.email} onChange={handleChange} required />
                    </label>
                </fieldset>
                <fieldset>
                    <legend>Seguridad</legend>
                    <label>
                        Contraseña
                        <input type="password" name="password" value={form.password} onChange={handleChange} required />
                    </label>
                </fieldset>
                <button type="submit" disabled={loading}>
                    {loading ? 'Creando...' : 'Crear negocio'}
                </button>
            </form>
        </div>
    )
}
