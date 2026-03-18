import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductForm from '../components/ProductForm'
import { addProduct } from '../services/firestoreService'
import './ProductCreate.css'

import { useAuth } from '../context/AuthContext'

function ProductCreate({ businessId = null }) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const { business } = useAuth()
  const bizId = business?.id || null

  const handleSaveProduct = async (productData) => {
    try {
      setLoading(true)
      setError(null)

      // Crear nuevo producto
      const id = businessId || business?.id || null
      await addProduct(productData, id)

      // Navegar a la lista de productos
      navigate('/productos', {
        state: { message: 'Producto creado exitosamente' }
      })
    } catch (err) {
      setError('Error al crear el producto: ' + err.message)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    navigate('/productos')
  }

  return (
    <div className="product-create-container">

      {error && (
        <div className="error-alert">
          <span>❌ {error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <ProductForm
        product={null}
        onSave={handleSaveProduct}
        onCancel={handleCancel}
        businessId={bizId}
      />

      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner">
            <span>⏳ Guardando producto...</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductCreate
