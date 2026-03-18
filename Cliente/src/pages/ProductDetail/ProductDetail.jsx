import React, { useState, useMemo, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { updateSEO } from '../../utils/seo'
import { addStructuredData, createProductSchema } from '../../utils/structuredData'
import './ProductDetail.css'

export default function ProductDetail({ models, businessInfo }) {
    const { modelSlug } = useParams()
    const [activeImgIndex, setActiveImgIndex] = useState(0)

    const product = useMemo(() => {
        return models.find(m => m.slug === modelSlug)
    }, [models, modelSlug])

    // Actualizar SEO cuando el producto cambia
    useEffect(() => {
        if (product) {
            const businessName = businessInfo?.name || 'Aries Arneses'
            updateSEO({
                title: `${product.modelName.toUpperCase()} - ${businessName} | ${product.section}`,
                description: product.description || `${product.modelName} de ${product.section}. Material: ${product.material || 'Ecocuero Premium'}. Compra arneses profesionales de alta calidad.`,
                image: (product.images && product.images[0]) || 'https://demo-low-ecommerce.netlify.app/Logo.png',
                url: window.location.href,
                type: 'product'
            })

            // Agregar schema structured data del producto
            addStructuredData(createProductSchema(product))
        }
    }, [product, modelSlug, businessInfo])

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [modelSlug])

    if (models.length > 0 && !product) {
        return (
            <div className="product-detail-page">
                <div className="detail-container" style={{ textAlign: 'center', padding: '5rem' }}>
                    <h2>Producto no encontrado</h2>
                    <Link to="/" className="back-button">Regresar al inicio</Link>
                </div>
            </div>
        )
    }

    if (!product) return <div className="loading">CARGANDO PRODUCTO...</div>

    // Obtener datos del producto
    const displayPrice = product.price || "Precio a consultar"
    const displayMaterial = product.material || "Ecocuero Premium"
    const displaySizes = product.availableSizes ? product.availableSizes.join(", ") : "Consultar disponibilidad"

    const handleWhatsApp = () => {
        const whatsappNumber = (businessInfo?.whatsapp || businessInfo?.contact?.whatsapp || import.meta.env.VITE_DEFAULT_WHATSAPP_NUMBER)?.toString().replace(/\+/g, '').replace(/\s/g, '')
        const businessName = businessInfo?.name || 'Aries Arneses'

        const message = `¡Hola ${businessName}!\n\nMe interesa este modelo de tu catálogo:\n📌 *${product.modelName.toUpperCase()}*\n📂 Categoría: ${product.section}\n🧵 Material: ${displayMaterial}\n📏 Talles: ${displaySizes}\n💰 Precio: $${product.price?.toLocaleString('es-AR')}\n\n¿Me podrían asesorar de forma personalizada?`
        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
        window.open(url, '_blank')
    }

    return (
        <div className="product-detail-page">
            <div className="detail-container">
                <div className="detail-gallery">
                    <img
                        className="detail-main-image"
                        src={product.images[activeImgIndex]}
                        alt={product.modelName}
                    />

                    {product.images.length > 1 && (
                        <div className="detail-thumbnails">
                            {product.images.map((img, idx) => (
                                <img
                                    key={idx}
                                    className={`detail-thumbnail ${activeImgIndex === idx ? 'active' : ''}`}
                                    src={img}
                                    onClick={() => setActiveImgIndex(idx)}
                                    alt={`Vista ${idx + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="detail-info">
                    <span className="detail-category-tag">
                        Colección {product.section}
                    </span>
                    <h1 className="detail-title">
                        {product.modelName.toUpperCase()}
                    </h1>
                    <div className="detail-divider"></div>

                    <div className="detail-specs">
                        <div className="spec-item">
                            <span className="spec-label">MATERIAL:</span>
                            <span className="spec-value">{displayMaterial}</span>
                        </div>
                        <div className="spec-item">
                            <span className="spec-label">TALLES DISPONIBLES:</span>
                            <span className="spec-value">{displaySizes}</span>
                        </div>
                    </div>

                    <p className="detail-description">
                        {product.description}
                    </p>

                    <div className="detail-price-section">
                        <span className="price-label">PRECIO:</span>
                        <span className="price-value">${product.price?.toLocaleString('es-AR')}</span>
                    </div>

                    <button className="premium-button" onClick={handleWhatsApp}>
                        CONSULTAR POR WHATSAPP
                    </button>
                </div>
            </div>
        </div>
    )
}
