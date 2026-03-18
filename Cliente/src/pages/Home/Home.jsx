import React, { useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import HeroSlider from '../../components/HeroSlider/HeroSlider'
import ProductCard from '../../components/ProductCard/ProductCard'
import { updateSEO } from '../../utils/seo'
import { addStructuredData, createOrganizationSchema } from '../../utils/structuredData'
import './Home.css'

export default function Home({ models, businessInfo }) {
    // Actualizar SEO de la página principal
    useEffect(() => {
        const businessName = businessInfo?.name || 'Catálogo Digital'
        updateSEO({
            title: `${businessName} - Catálogo Profesional`,
            description: businessInfo?.description || 'Catálogo profesional de productos. Diseño innovador y artesanal.',
            image: businessInfo?.logo || 'https://demo-low-ecommerce.netlify.app/Logo.png',
            url: window.location.href,
            type: 'website'
        })

        // Agregar schema structured data
        addStructuredData(createOrganizationSchema())
    }, [businessInfo])

    // Tomamos una muestra de productos para la sección destacada
    const featuredProducts = useMemo(() => {
        return models.slice(0, 3)
    }, [models])

    return (
        <div className="home-page">
            <HeroSlider businessInfo={businessInfo} />

            <section className="featured-section">
                <div className="section-header">
                    <span className="section-tag">CURATED SELECTION</span>
                    <h2 className="section-title">Diseños Destacados</h2>
                    <div className="title-accent"></div>
                </div>

                <div className="featured-grid">
                    {featuredProducts.map((product, idx) => (
                        <ProductCard
                            key={idx}
                            {...product}
                        />
                    ))}
                </div>

                <div className="catalog-cta-container">
                    <Link to="/productos" className="full-catalog-btn">
                        VER CATÁLOGO COMPLETO
                    </Link>
                </div>
            </section>
            <section className="about-brand">
                <div className="about-content">
                    <h3 className="about-title">{businessInfo?.name || 'Artesanía sin límites'}</h3>
                    <p className="about-text">
                        {businessInfo?.description ? (
                            businessInfo.description
                        ) : (
                            <>
                                Cada diseño de <strong>{businessInfo?.name || 'nuestro catálogo'}</strong> es confeccionado desde cero,
                                de manera artesanal y a medida.
                            </>
                        )}
                    </p>
                </div>
            </section>
        </div>
    )
}
