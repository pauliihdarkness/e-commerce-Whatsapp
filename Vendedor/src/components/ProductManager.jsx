import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProductManager.css'
import ProductList from './ProductList'

// icons
import {
  FiSearch,
  FiPlusCircle,
  FiList,
  FiDownload,
  FiPlus,
  FiFilter,
  FiChevronDown,
  FiLayers
} from 'react-icons/fi'
import {
  getProducts,
  deleteProduct,
  updateProduct
} from '../services/firestoreService'

import { useAuth } from '../context/AuthContext'

function ProductManager({ businessId = null }) {
  const { business } = useAuth()
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('todas')
  const [filterStock, setFilterStock] = useState('todas')
  const [sortBy, setSortBy] = useState('reciente')
  const [showSortDropdown, setShowSortDropdown] = useState(false)
  const [showFilterDropdown, setShowFilterDropdown] = useState(false)
  const [showFeatureModal, setShowFeatureModal] = useState(false)

  useEffect(() => {
    fetchProducts()
  }, [businessId, business?.id])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const id = businessId || business?.id || null

      console.log('[ProductManager] Cargando productos con businessId:', id)

      const data = await Promise.race([
        getProducts(id),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout al cargar productos')), 10000))
      ])

      console.log('[ProductManager] Productos cargados:', data.length, 'productos')
      setProducts(data || [])
    } catch (err) {
      console.error('[ProductManager] Error al cargar:', err)
      setError('Error al cargar los productos: ' + err.message)
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      try {
        const id = businessId || business?.id || null
        await deleteProduct(productId, id)
        setProducts(products.filter(p => p.id !== productId))
      } catch (err) {
        setError('Error al eliminar el producto: ' + err.message)
      }
    }
  }

  const handleQuickUpdate = async (productId, partialData) => {
    try {
      const id = businessId || business?.id || null
      // Buscamos el producto actual para mantener su nombre (el slug lo requiere en firestoreService)
      const currentProduct = products.find(p => p.id === productId)
      const dataToSave = { ...currentProduct, ...partialData }

      await updateProduct(productId, dataToSave, id)
      setProducts(prev => prev.map(p =>
        p.id === productId ? { ...p, ...partialData } : p
      ))
    } catch (err) {
      console.error('Error en actualización rápida:', err)
      setError('No se pudo actualizar el producto')
    }
  }

  // Función para filtrar productos
  const getFilteredProducts = () => {
    let filtered = products.filter(product => {
      // Filtro de búsqueda (Nombre, descripción, SKU, tags)
      const searchLower = searchTerm.toLowerCase()
      const matchSearch =
        product.name.toLowerCase().includes(searchLower) ||
        (product.description && product.description.toLowerCase().includes(searchLower)) ||
        (product.sku && String(product.sku).toLowerCase().includes(searchLower)) ||
        (product.tags && Array.isArray(product.tags) && product.tags.some(tag => tag.toLowerCase().includes(searchLower)))

      // Filtro de categoría
      const matchCategory = filterCategory === 'todas' || product.category === filterCategory

      // Filtro de stock
      const matchStock = filterStock === 'todas' ||
        (filterStock === 'disponible' ? product.inStock : !product.inStock)

      return matchSearch && matchCategory && matchStock
    })

    // Aplicar ordenamiento
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'nombre-asc':
          return a.name.localeCompare(b.name)
        case 'nombre-desc':
          return b.name.localeCompare(a.name)
        case 'precio-asc':
          return a.price - b.price
        case 'precio-desc':
          return b.price - a.price
        case 'categoria-asc':
          return a.category.localeCompare(b.category)
        case 'categoria-desc':
          return b.category.localeCompare(a.category)
        case 'reciente':
          return (b.createdAt || 0) - (a.createdAt || 0)
        default:
          return 0
      }
    })

    return filtered
  }

  const filteredProducts = getFilteredProducts()

  // Obtener categorías únicas
  const categories = ['todas', ...new Set(products.map(p => p.category))]

  if (loading) {
    return <div className="loading">Cargando productos...</div>
  }

  return (
    <div className="product-manager">
      <div className="product-manager-actions-bar">
        <div className="header-actions">
          <button className="btn-secondary-outline" onClick={() => setShowFeatureModal(true)}>
            <FiDownload /> Exportar e importar
          </button>
          <button
            className="btn-primary-blue"
            onClick={() => navigate('/productos/nuevo')}
          >
            <FiPlusCircle /> Agregar producto
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Buscador y Filtros Estilo Pro */}
      <div className="toolbar-container">
        <div className="search-wrapper">
          <FiSearch className="search-icon-pro" />
          <input
            type="text"
            placeholder="Buscar por nombre, SKU o tags"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input-pro"
          />
        </div>

        <div className="toolbar-actions">
          <div className="toolbar-dropdown-wrapper">
            <button
              className={`btn-toolbar ${filterCategory !== 'todas' || filterStock !== 'todas' ? 'active' : ''}`}
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            >
              <FiFilter /> <span>Filtrar</span>
            </button>
            {showFilterDropdown && (
              <div className="toolbar-dropdown filter-menu">
                <div className="dropdown-section">
                  <label>Categoría</label>
                  <select
                    value={filterCategory}
                    onChange={(e) => {
                      setFilterCategory(e.target.value)
                      setShowFilterDropdown(false)
                    }}
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat === 'todas' ? 'Todas las categorías' : cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="dropdown-section">
                  <label>Inventario</label>
                  <select
                    value={filterStock}
                    onChange={(e) => {
                      setFilterStock(e.target.value)
                      setShowFilterDropdown(false)
                    }}
                  >
                    <option value="todas">Todo el inventario</option>
                    <option value="disponible">En Stock</option>
                    <option value="agotado">Sin Stock</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="toolbar-dropdown-wrapper">
            <button
              className="btn-toolbar dropdown"
              onClick={() => setShowSortDropdown(!showSortDropdown)}
            >
              <span className="sort-icon">⇅</span>
              <span>
                {sortBy === 'reciente' ? 'Más nuevo' :
                  sortBy === 'precio-asc' ? 'Precio: Menor' :
                    sortBy === 'precio-desc' ? 'Precio: Mayor' :
                      sortBy === 'nombre-asc' ? 'Nombre: A-Z' :
                        sortBy === 'nombre-desc' ? 'Nombre: Z-A' : 'Ordenar'}
              </span>
              <FiChevronDown />
            </button>
            {showSortDropdown && (
              <div className="toolbar-dropdown sort-menu">
                <button onClick={() => { setSortBy('reciente'); setShowSortDropdown(false); }}>Más reciente</button>
                <button onClick={() => { setSortBy('nombre-asc'); setShowSortDropdown(false); }}>Nombre: A - Z</button>
                <button onClick={() => { setSortBy('nombre-desc'); setShowSortDropdown(false); }}>Nombre: Z - A</button>
                <button onClick={() => { setSortBy('precio-asc'); setShowSortDropdown(false); }}>Precio: Menor a Mayor</button>
                <button onClick={() => { setSortBy('precio-desc'); setShowSortDropdown(false); }}>Precio: Mayor a Menor</button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="items-count-indicator">
        {filteredProducts.length} productos
      </div>

      <ProductList
        products={filteredProducts}
        onDelete={handleDeleteProduct}
        onQuickUpdate={handleQuickUpdate}
      />

      {/* Modal Función no disponible */}
      {showFeatureModal && (
        <div className="modal-overlay">
          <div className="modal-content feature-modal">
            <div className="modal-icon-wrapper">
              <FiLayers size={48} className="feature-icon" />
            </div>
            <h2>Próximamente</h2>
            <p>Esta función aún no está disponible, estamos trabajando en ella.</p>
            <div className="modal-actions">
              <button
                className="btn-primary-blue"
                onClick={() => setShowFeatureModal(false)}
                style={{ width: '100%' }}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div >
  )
}

export default ProductManager
