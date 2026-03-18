import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './ProductList.css'

// icons
import { FiEdit2, FiTrash2, FiEye, FiCamera, FiShare2, FiPackage, FiMoreVertical } from 'react-icons/fi'

// Función para formatear precio simple
const formatSimplePrice = (price) => {
  return price ? price.toString() : ''
}

function ProductList({ products, onDelete, onQuickUpdate }) {
  const navigate = useNavigate()
  const { business } = useAuth()
  const [selectedIds, setSelectedIds] = useState([])
  const [activeMenuId, setActiveMenuId] = useState(null)

  const BASE_URL = import.meta.env.VITE_URL_DOMINIO || window.location.origin
  const baseHost = new URL(BASE_URL).host // e.g., localhost:5174 (includes port)

  // Construir URL con subdominio
  const buildSubdomainURL = (slug) => {
    const protocol = new URL(BASE_URL).protocol
    return `${protocol}//${slug}.${baseHost}`
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === products.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(products.map(p => p.id))
    }
  }

  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  if (products.length === 0) {
    return (
      <div className="no-products">
        <FiPackage size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
        <p>No se encontraron productos.</p>
      </div>
    )
  }

  return (
    <div className="product-table-container">
      <table className="product-table">
        <thead>
          <tr>
            <th className="col-check">
              <input
                type="checkbox"
                checked={selectedIds.length === products.length && products.length > 0}
                onChange={toggleSelectAll}
              />
            </th>
            <th className="col-product">Producto</th>
            <th className="col-price">Precio</th>
            <th className="col-actions">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {products.map(product => (
            <tr key={product.id} className={selectedIds.includes(product.id) ? 'selected-row' : ''}>
              <td className="col-check">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(product.id)}
                  onChange={() => toggleSelect(product.id)}
                />
              </td>
              <td className="col-product">
                <div className="product-info-cell">
                  <div className="product-thumb">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt="" />
                    ) : (
                      <FiCamera opacity={0.3} />
                    )}
                  </div>
                  <div className="product-details">
                    <span
                      className="product-name-link"
                      onClick={() => navigate(`/productos/${product.id}/editar`)}
                    >
                      {product.name}
                    </span>
                  </div>
                </div>
                <button
                  className="btn-mobile-menu"
                  onClick={() => setActiveMenuId(activeMenuId === product.id ? null : product.id)}
                >
                  <FiMoreVertical />
                </button>
              </td>
              <td className="col-price">
                <label className="mobile-only-label">Precio</label>
                <div className="price-display-cell">
                  <span className="list-price-symbol">$</span>
                  <span className="price-amount">
                    {Number(product.price).toLocaleString('es-AR')}
                  </span>
                </div>
              </td>
              <td className={`col-actions ${activeMenuId === product.id ? 'mobile-active' : ''}`}>
                <div className="action-buttons-group">
                  <button
                    className="btn-icon-action"
                    onClick={() => {
                      // copy public URL to clipboard
                      const slug = business?.slug || ''
                      const categorySlug = product.category.toLowerCase().replace(/ /g, '-')
                      const productSlug = product.slug || product.id
                      const url = `${buildSubdomainURL(slug)}/productos/${categorySlug}/${productSlug}`
                      navigator.clipboard.writeText(url)
                      alert('Enlace copiado:\n' + url)
                    }}
                    title="Compartir enlace"
                  >
                    <FiShare2 />
                  </button>
                  <button
                    className="btn-icon-action"
                    onClick={() => {
                      const slug = business?.slug || ''
                      const categorySlug = product.category.toLowerCase().replace(/ /g, '-')
                      const productSlug = product.slug || product.id
                      const url = `${buildSubdomainURL(slug)}/productos/${categorySlug}/${productSlug}`
                      window.open(url, '_blank')
                    }}
                    title="Ver en tienda"
                  >
                    <FiEye />
                  </button>
                  <button
                    className="btn-icon-action danger"
                    onClick={() => onDelete(product.id)}
                    title="Eliminar"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="table-pagination-footer">
        <span>Mostrando 1-{products.length} productos de {products.length}</span>
      </div>
    </div>
  )
}

export default ProductList
