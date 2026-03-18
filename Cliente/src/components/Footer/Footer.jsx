import React from 'react'
import { MapPin, Sparkles, CreditCard, Truck, Instagram } from 'lucide-react'
import './Footer.css'

export default function Footer({ businessInfo }) {
    const { contact, name, city, province } = businessInfo || {}

    return (
        <footer className="main-footer">
            <div className="footer-container">
                <div className="footer-grid">
                    {/* Ubicación */}
                    <div className="footer-section">
                        <div className="footer-icon-circle">
                            <MapPin size={24} strokeWidth={1.5} />
                        </div>
                        <h4>UBICACIÓN</h4>
                        <p>{city ? `${city}, ${province || ''}` : 'Consultar ubicación'}</p>
                    </div>

                    {/* Propuesta de Valor */}
                    <div className="footer-section">
                        <div className="footer-icon-circle">
                            <Sparkles size={24} strokeWidth={1.5} />
                        </div>
                        <h4>DISEÑO</h4>
                        <p>Arneses a medida<br />y sin género</p>
                    </div>

                    {/* Pagos */}
                    <div className="footer-section">
                        <div className="footer-icon-circle">
                            <CreditCard size={24} strokeWidth={1.5} />
                        </div>
                        <h4>PAGOS</h4>
                        <p>Todos los medios<br />de pago aceptados</p>
                    </div>

                    {/* Envíos */}
                    <div className="footer-section">
                        <div className="footer-icon-circle">
                            <Truck size={24} strokeWidth={1.5} />
                        </div>
                        <h4>ENVÍOS</h4>
                        <p>A todo el país 🇦🇷<br />Despacho inmediato</p>
                    </div>
                </div>

                <div className="footer-bottom">
                    <div className="footer-social">
                        {contact?.instagram && (
                            <a
                                href={`https://www.instagram.com/${contact.instagram.replace('@', '')}/`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="footer-ig-link"
                            >
                                <Instagram size={20} />
                                <span>@{contact.instagram.replace('@', '').toUpperCase()}</span>
                            </a>
                        )}
                    </div>

                    <p className="footer-copyright">
                        © {new Date().getFullYear()} {name || 'CATÁLOGO DIGITAL'}. <span className="footer-tag">CRAFTED FOR PERFORMANCE</span>
                    </p>
                </div>
            </div>
        </footer>
    )
}
