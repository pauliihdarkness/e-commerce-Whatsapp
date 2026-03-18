import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ProductForm from '../components/ProductForm'
import { getProducts, updateProduct, deleteProduct } from '../services/firestoreService'
import { useAuth } from '../context/AuthContext'
import './ProductEdit.css'

function ProductEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { business } = useAuth()
  const bizId = business?.id || null
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        setError(null)

        if (!bizId) {
          setError('No se pudo cargar el negocio')
          setLoading(false)
          return
        }

        const products = await getProducts(bizId)
        const foundProduct = products.find(p => String(p.id) === String(id))

        if (!foundProduct) {
          setError('Producto no encontrado')
          setLoading(false)
          return
        }

        setProduct(foundProduct)
        setLoading(false)
      } catch (err) {
        setError('Error al cargar el producto: ' + err.message)
        console.error(err)
        setLoading(false)
      }
    }

    if (bizId) {
      fetchProduct()
    }
  }, [id, bizId])

  const handleSaveProduct = async (productData) => {
    try {
      setSaving(true)
      setError(null)

      await updateProduct(id, productData, bizId)

      navigate('/productos', {
        state: { message: 'Producto actualizado exitosamente' }
      })
    } catch (err) {
      setError('Error al actualizar el producto: ' + err.message)
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteProduct = async () => {
    if (!window.confirm('⚠️ ¿Estás seguro de que deseas eliminar este producto?')) {
      return
    }

    try {
      setSaving(true)
      setError(null)

      await deleteProduct(id, bizId)

      navigate('/productos', {
        state: { message: 'Producto eliminado exitosamente' }
      })
    } catch (err) {
      setError('Error al eliminar el producto: ' + err.message)
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/productos')
  }

  if (loading) {
    return (
      <div className="product-edit-container">
        <div className="loading-state">
          <span>⏳ Cargando producto...</span>
        </div>
      </div>
    )
  }

  if (error && !product) {
    return (
      <div className="product-edit-container">
        <div className="error-alert">
          <span>❌ {error}</span>
          <button onClick={() => navigate('/productos')}>Volver a productos</button>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="product-edit-container">
        <div className="error-alert">
          <span>❌ Producto no encontrado</span>
          <button onClick={() => navigate('/productos')}>Volver a productos</button>
        </div>
      </div>
    )
  }

  return (
    <div className="product-edit-container">

      {error && (
        <div className="error-alert">
          <span>❌ {error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <ProductForm
        product={product}
        onSave={handleSaveProduct}
        onCancel={handleCancel}
        businessId={bizId}
      />

      <div className="delete-section-card">
        <h3>⚠️ Zona de Peligro</h3>
        <p>Una vez que elimines este producto, no se puede recuperar.</p>
        <button
          className="btn-delete"
          onClick={handleDeleteProduct}
          disabled={saving}
        >
          🗑️ Eliminar Producto
        </button>
      </div>

      {saving && (
        <div className="loading-overlay">
          <div className="loading-spinner">
            <span>⏳ Procesando...</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductEdit
