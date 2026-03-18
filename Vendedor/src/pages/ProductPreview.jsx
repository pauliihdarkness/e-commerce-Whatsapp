import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import './ProductPreview.css'
import { getProduct } from '../services/firestoreService'
import { useAuth } from '../context/AuthContext'

function ProductPreview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { business } = useAuth()
  const bizId = business?.id || null

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeImgIndex, setActiveImgIndex] = useState(0)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const p = await getProduct(id, bizId)
        setProduct(p)
      } catch (err) {
        console.error('Error al cargar producto:', err)
        setError(err.message || 'Error al cargar producto')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, bizId])

  if (loading) return <div className="product-detail-page">Cargando producto...</div>
  if (error) return <div className="product-detail-page">Error: {error}</div>
  if (!product) return <div className="product-detail-page">Producto no encontrado</div>

  // map fields to public view expectations
  const displayPrice = product.price || 'Precio a consultar'
  const displayMaterial = product.material || '—'
  const displaySizes = product.availableSizes && product.availableSizes.length > 0 ? product.availableSizes.join(', ') : 'Consultar disponibilidad'
  const collectionLabel = product.subCategory || product.category || ''
  const mainImage = product.images && product.images.length ? product.images[activeImgIndex] : ''

  return (
    <div className="product-detail-page">
      <div className="detail-container">
        <div className="detail-gallery">
          <div className="gallery-card">
            <img
              className="detail-main-image"
              src={mainImage}
              alt={product.name}
            />

            {product.images && product.images.length > 1 && (
              <div className="detail-thumbnails">
                {product.images.map((img, idx) => (
                  <img
                    key={idx}
                    className={`detail-thumbnail ${idx === activeImgIndex ? 'active' : ''}`}
                    src={img}
                    onClick={() => setActiveImgIndex(idx)}
                    alt={`Vista ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="detail-info">
          <span className="detail-collection">COLECCIÓN {collectionLabel}</span>
          {product.madeToOrder && <span className="made-badge">A PEDIDO</span>}
          <h1 className="detail-title">{(product.name || '').toString().toUpperCase()}</h1>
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

          <p className="detail-description">{product.description || '—'}</p>

          <div className="detail-price-section">
            <span className="price-label">PRECIO:</span>
            <span className="price-value">{typeof product.price === 'number' ? `$${product.price.toLocaleString('es-AR')}` : displayPrice}</span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn-edit" onClick={() => navigate(`/productos/${product.id}/editar`)}><FiEdit2 /> Editar</button>
            <button className="btn-back" onClick={() => navigate('/productos')}>↩️ Volver</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductPreview
