import { useState, useEffect } from 'react'
import './PriceManager.css'
import PriceEditor from './PriceEditor'
import { getPrices, updatePrices } from '../services/firestoreService'

function PriceManager() {
  const [prices, setPrices] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editingCategory, setEditingCategory] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchPrices()
  }, [])

  const fetchPrices = async () => {
    try {
      setLoading(true)
      const data = await getPrices()
      setPrices(data)
      setError(null)
    } catch (err) {
      setError('Error al cargar los precios: ' + err.message)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSavePrice = async (category, model, newPrice) => {
    try {
      setSaving(true)
      const updatedPrices = {
        ...prices,
        [category]: {
          ...prices[category],
          [model]: newPrice
        }
      }

      await updatePrices(category, updatedPrices[category])
      setPrices(updatedPrices)
      setError(null)
    } catch (err) {
      setError('Error al guardar el precio: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteModel = async (category, model) => {
    if (window.confirm(`¿Eliminar ${model}?`)) {
      try {
        setSaving(true)
        const updatedCategory = { ...prices[category] }
        delete updatedCategory[model]

        if (Object.keys(updatedCategory).length === 0) {
          const updatedPrices = { ...prices }
          delete updatedPrices[category]
          setPrices(updatedPrices)
        } else {
          await updatePrices(category, updatedCategory)
          setPrices({
            ...prices,
            [category]: updatedCategory
          })
        }
        setError(null)
      } catch (err) {
        setError('Error al eliminar modelo: ' + err.message)
      } finally {
        setSaving(false)
      }
    }
  }

  const handleAddModel = async (category, modelName, price) => {
    try {
      setSaving(true)
      const updatedPrices = {
        ...prices,
        [category]: {
          ...prices[category],
          [modelName]: parseFloat(price)
        }
      }

      await updatePrices(category, updatedPrices[category])
      setPrices(updatedPrices)
      setError(null)
    } catch (err) {
      setError('Error al agregar modelo: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="loading">Cargando precios...</div>
  }

  return (
    <div className="price-manager">

      {error && <div className="error-message">{error}</div>}

      <div className="categories-container">
        {Object.entries(prices).map(([category, models]) => (
          <div key={category} className="category-section">
            <div className="category-header">
              <h3>📂 {category}</h3>
              <span className="model-count">{Object.keys(models).length} modelos</span>
            </div>

            <PriceEditor
              category={category}
              models={models}
              onSavePrice={handleSavePrice}
              onDeleteModel={handleDeleteModel}
              onAddModel={handleAddModel}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export default PriceManager
