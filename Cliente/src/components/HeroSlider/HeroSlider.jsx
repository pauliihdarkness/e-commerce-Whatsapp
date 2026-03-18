import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getHeroSlides } from '../../services/firestoreService'
import './HeroSlider.css'

export default function HeroSlider({ businessInfo }) {
    const [current, setCurrent] = useState(0)
    const [slides, setSlides] = useState([])
    const slug = businessInfo?.slug || ''
    const businessName = businessInfo?.name || 'Aries Arneses'
    const whatsappNumber = businessInfo?.contact?.whatsapp?.replace(/\+/g, '').replace(/\s/g, '') || import.meta.env.VITE_DEFAULT_WHATSAPP_NUMBER;
    const instagramUser = businessInfo?.contact?.instagram?.replace('@', '') || 'aries.arneses'

    const WHATSAPP_URL = `https://wa.me/${whatsappNumber}?text=Hola%20${encodeURIComponent(businessName)}%2C%20quiero%20consultar%20sobre%20un%20pedido`
    const INSTAGRAM_URL = `https://www.instagram.com/${instagramUser}/`

    // cargar slides desde Firestore
    useEffect(() => {
        const load = async () => {
            if (!businessInfo?.id) return
            try {
                const data = await getHeroSlides(businessInfo.id)
                if (data && data.length > 0) {
                    setSlides(data)
                } else {
                    setSlides([]) // no mostrar slider si no hay elementos
                }
            } catch (err) {
                console.error('Error cargando hero slides:', err)
            }
        }

        load()
    }, [businessInfo])

    useEffect(() => {
        if (slides.length === 0) return
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % slides.length)
        }, 6000)
        return () => clearInterval(timer)
    }, [slides.length])

    if (slides.length === 0) return null

    return (
        <section className="hero-slider">
            {slides.map((slide, index) => (
                <div
                    key={slide.id}
                    className={`slide ${index === current ? 'active' : ''}`}
                    style={{ backgroundImage: `url(${slide.image})` }}
                >
                    <div className="slide-overlay"></div>
                    <div className="slide-content">
                        <span className="slide-tag">EXCLUSIVE DESIGN</span>
                        <h2 className="slide-title" style={{ whiteSpace: 'pre-line' }}>{slide.title}</h2>
                        <p className="slide-subtitle">{slide.subtitle}</p>
                        {slide.external ? (
                            <a
                                href={slide.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="slide-cta"
                            >
                                {slide.cta}
                            </a>
                        ) : (
                            <Link to={slide.href} className="slide-cta">
                                {slide.cta}
                            </Link>
                        )}
                    </div>
                </div>
            ))}

            <div className="slider-dots">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        className={`dot ${index === current ? 'active' : ''}`}
                        onClick={() => setCurrent(index)}
                    />
                ))}
            </div>
        </section>
    )
}
