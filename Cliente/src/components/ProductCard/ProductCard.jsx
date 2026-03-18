import React from 'react'
import { useNavigate } from 'react-router-dom'
import './ProductCard.css'

export default function ProductCard({ section, categorySlug, modelName, images, basePath, slug, price, priceFormatted, material, availableSizes }) {
    const navigate = useNavigate()
    const coverImage = images[0]

    // Valores por defecto si no existen
    const displayPrice = priceFormatted || `$${price?.toLocaleString('es-AR')}` || "Precio a consultar"
    const displayMaterial = material || "Ecocuero Premium"
    const displaySizes = availableSizes ? availableSizes.join(", ") : "Consultar disponibilidad"

    const handleOpen = (e) => {
        e.preventDefault()
        navigate(`/productos/${categorySlug}/${slug}`)
    }

    return (
        <div className="card" onClick={handleOpen}>
            <div className="image-wrapper">
                <span className="card-badge">{section}</span>
                <img
                    className="product-img"
                    src={coverImage}
                    alt={modelName}
                />
                {images.length > 1 && (
                    <span className="image-count">{images.length} FOTOS</span>
                )}
            </div>
            <div className="card-info">
                <div className="card-meta">
                    <span className="card-material">{displayMaterial}</span>
                </div>
                <h3 className="card-title" title={modelName}>{modelName}</h3>
                <p className="card-variants">{displaySizes}</p>
                <div className="card-footer">
                    <span className="card-price-tag">{displayPrice}</span>
                    <button className="card-action-btn">VER MÁS</button>
                </div>
            </div>
        </div>
    )
}
