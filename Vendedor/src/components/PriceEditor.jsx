import { useState } from 'react'
import './PriceEditor.css'

function PriceEditor({ category, models, onSavePrice, onDeleteModel, onAddModel }) {
  const [editingModel, setEditingModel] = useState(null)
  const [editingPrice, setEditingPrice] = useState('')
  const [newModelName, setNewModelName] = useState('')
  const [newModelPrice, setNewModelPrice] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleEdit = (model, price) => {
    setEditingModel(model)
    setEditingPrice(price.toString())
  }

  const handleSave = async () => {
    const price = parseFloat(editingPrice)
    if (!isNaN(price) && price >= 0) {
      try {
        setSaving(true)
        await onSavePrice(category, editingModel, price)
        setEditingModel(null)
        setEditingPrice('')
      } catch (error) {
        console.error('Error al guardar precio:', error)
        alert('Error al guardar el precio')
      } finally {
        setSaving(false)
      }
    } else {
      alert('Ingresa un precio válido')
    }
  }

  const handleAddModel = async () => {
    if (!newModelName.trim()) {
      alert('Ingresa un nombre para el modelo')
      return
    }
    const price = parseFloat(newModelPrice)
    if (isNaN(price) || price < 0) {
      alert('Ingresa un precio válido')
      return
    }
    try {
      setSaving(true)
      await onAddModel(category, newModelName, price)
      setNewModelName('')
      setNewModelPrice('')
      setShowAddForm(false)
    } catch (error) {
      console.error('Error al agregar modelo:', error)
      alert('Error al agregar el modelo')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="price-editor">
      <table className="prices-table">
        <thead>
          <tr>
            <th>Modelo</th>
            <th>Precio (ARS)</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(models).map(([model, price]) => (
            <tr key={model}>
              <td className="model-name">{model}</td>
              <td className="model-price">
                {editingModel === model ? (
                  <input
                    type="number"
                    value={editingPrice}
                    onChange={(e) => setEditingPrice(e.target.value)}
                    className="price-input"
                    min="0"
                  />
                ) : (
                  `$${price.toLocaleString('es-AR')}`
                )}
              </td>
              <td className="model-actions">
                {editingModel === model ? (
                  <>
                    <button
                      className="btn-save-price"
                      onClick={handleSave}
                    >
                      ✓ Guardar
                    </button>
                    <button
                      className="btn-cancel-price"
                      onClick={() => setEditingModel(null)}
                    >
                      ✕ Cancelar
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="btn-edit-price"
                      onClick={() => handleEdit(model, price)}
                    >
                      ✏️ Editar
                    </button>
                    <button
                      className="btn-delete-price"
                      onClick={() => onDeleteModel(category, model)}
                    >
                      🗑️ Eliminar
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="add-model-section">
        {showAddForm ? (
          <div className="add-model-form">
            <input
              type="text"
              placeholder="Nombre del modelo"
              value={newModelName}
              onChange={(e) => setNewModelName(e.target.value)}
              className="model-input"
            />
            <input
              type="number"
              placeholder="Precio"
              value={newModelPrice}
              onChange={(e) => setNewModelPrice(e.target.value)}
              className="price-input"
              min="0"
            />
            <button
              className="btn-add-model"
              onClick={handleAddModel}
            >
              + Agregar
            </button>
            <button
              className="btn-cancel-add"
              onClick={() => setShowAddForm(false)}
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            className="btn-add-new"
            onClick={() => setShowAddForm(true)}
          >
            + Agregar Nuevo Modelo
          </button>
        )}
      </div>
    </div>
  )
}

export default PriceEditor
