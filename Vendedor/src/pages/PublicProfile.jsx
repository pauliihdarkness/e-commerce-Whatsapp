import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getBusinessBySlug } from '../services/firestoreService'
import { FiInstagram, FiMessageCircle, FiMapPin, FiMail, FiChevronRight } from 'react-icons/fi'
import { FaTiktok, FaTelegramPlane } from 'react-icons/fa'
import './PublicProfile.css'

function PublicProfile() {
    const { slug } = useParams()
    const [business, setBusiness] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchBusiness = async () => {
            try {
                setLoading(true)
                const data = await getBusinessBySlug(slug)
                if (!data) {
                    setError('Negocio no encontrado')
                } else {
                    setBusiness(data)
                }
            } catch (err) {
                console.error(err)
                setError('Error al cargar el perfil')
            } finally {
                setLoading(false)
            }
        }
        fetchBusiness()
    }, [slug])

    if (loading) {
        return (
            <div className="public-loading">
                <div className="loader"></div>
                <p>Cargando perfil...</p>
            </div>
        )
    }

    if (error || !business) {
        return (
            <div className="public-error">
                <h1>404</h1>
                <p>{error || 'Perfil no disponible'}</p>
                <Link to="/" className="btn-back-home">Volver al inicio</Link>
            </div>
        )
    }

    const { contact, theme, name, description, banner, logo, address, city, province, showAddress } = business
    const primaryColor = theme?.primaryColor || '#006ce1'

    return (
        <div className="public-profile-container" style={{ '--primary-color': primaryColor }}>
            {/* Banner Section */}
            <div
                className="public-banner"
                style={banner ? { backgroundImage: `url(${banner})` } : { background: `linear-gradient(135deg, ${primaryColor} 0%, #0f172a 100%)` }}
            >
                <div className="banner-overlay"></div>
            </div>

            {/* Profile Info Header */}
            <div className="public-header-content">
                <div className="public-logo-wrapper">
                    {logo ? (
                        <img src={logo} alt={name} className="public-logo" />
                    ) : (
                        <div className="public-logo-placeholder">{name.charAt(0).toUpperCase()}</div>
                    )}
                </div>

                <div className="public-main-info">
                    <h1 className="public-business-name">{name}</h1>
                    {description && <p className="public-description">{description}</p>}

                    {showAddress && address && (
                        <div className="public-location">
                            <FiMapPin />
                            <span>{address}, {city}, {province}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Actions / Social Grid */}
            <div className="public-actions-section">
                <h2 className="section-title">Encuéntranos en</h2>

                <div className="social-grid">
                    {contact?.whatsapp && (
                        <a
                            href={`https://wa.me/${contact.whatsapp.replace(/\+/g, '').replace(/\s/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="social-card whatsapp"
                        >
                            <div className="social-icon"><FiMessageCircle /></div>
                            <div className="social-info">
                                <span>WhatsApp</span>
                                <p className="handle-text">{contact.whatsapp}</p>
                            </div>
                            <FiChevronRight className="arrow" />
                        </a>
                    )}

                    {contact?.instagram && (
                        <a
                            href={`https://instagram.com/${contact.instagram.replace('@', '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="social-card instagram"
                        >
                            <div className="social-icon"><FiInstagram /></div>
                            <div className="social-info">
                                <span>Instagram</span>
                                <p className="handle-text">@{contact.instagram.replace('@', '')}</p>
                            </div>
                            <FiChevronRight className="arrow" />
                        </a>
                    )}

                    {contact?.tiktok && (
                        <a
                            href={`https://tiktok.com/@${contact.tiktok.replace('@', '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="social-card tiktok"
                        >
                            <div className="social-icon"><FaTiktok /></div>
                            <div className="social-info">
                                <span>TikTok</span>
                                <p className="handle-text">@{contact.tiktok.replace('@', '')}</p>
                            </div>
                            <FiChevronRight className="arrow" />
                        </a>
                    )}

                    {contact?.telegram && (
                        <a
                            href={contact.telegram.startsWith('http') ? contact.telegram : `https://t.me/${contact.telegram.replace('@', '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="social-card telegram"
                        >
                            <div className="social-icon"><FaTelegramPlane /></div>
                            <div className="social-info">
                                <span>Telegram</span>
                                <p className="handle-text">@{contact.telegram.replace('@', '').split('/').pop()}</p>
                            </div>
                            <FiChevronRight className="arrow" />
                        </a>
                    )}

                    {contact?.email && (
                        <a
                            href={`mailto:${contact.email}`}
                            className="social-card email"
                        >
                            <div className="social-icon"><FiMail /></div>
                            <div className="social-info">
                                <span>Email</span>
                                <p className="handle-text">{contact.email}</p>
                            </div>
                            <FiChevronRight className="arrow" />
                        </a>
                    )}
                </div>
            </div>

            <footer className="public-footer">
                <p>Potenciado por <strong>Catálogo Digital</strong></p>
            </footer>
        </div>
    )
}

export default PublicProfile
