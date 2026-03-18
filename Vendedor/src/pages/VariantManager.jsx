import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getVariantTypes,
  createVariantType,
  updateVariantType,
  deleteVariantType,
  getVariants,
  createVariant,
  updateVariantValue,
  deleteVariant
} from '../services/firestoreService'
import { FiPlus, FiTrash2, FiBox, FiCheck, FiX, FiLayers, FiEdit2, FiPlusCircle } from 'react-icons/fi'
import './VariantManager.css'

const VariantManager = () => {
  const { business } = useAuth()
  const bizId = business?.id || null

  const [variantTypes, setVariantTypes] = useState([])
  const [allVariants, setAllVariants] = useState([])
  const [loading, setLoading] = useState(true)

  // Estados de Modales
  const [showTypeModal, setShowTypeModal] = useState(false)
  const [showValueModal, setShowValueModal] = useState(false)
  const [isEditingType, setIsEditingType] = useState(false)
  const [isEditingValue, setIsEditingValue] = useState(false)
  const [editingTypeObj, setEditingTypeObj] = useState(null)
  const [editingValueObj, setEditingValueObj] = useState(null)
  const [newTypeName, setNewTypeName] = useState('')
  const [newValue, setNewValue] = useState('')
  const [activeType, setActiveType] = useState(null) // { id, name }

  // Cargar datos de Firestore
  const loadData = async () => {
    if (!bizId) return;
    setLoading(true)
    try {
      const types = await getVariantTypes(bizId)
      const vars = await getVariants(bizId)
      setVariantTypes(types)
      setAllVariants(vars)
    } catch (error) {
      console.error('Error al cargar variantes:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [bizId])

  const handleOpenTypeModal = () => {
    setNewTypeName('')
    setIsEditingType(false)
    setEditingTypeObj(null)
    setShowTypeModal(true)
  }

  const handleCloseTypeModal = () => {
    setShowTypeModal(false)
    setIsEditingType(false)
    setEditingTypeObj(null)
    setNewTypeName('')
  }

  const handleOpenEditTypeModal = (type) => {
    setNewTypeName(type.name)
    setEditingTypeObj(type)
    setIsEditingType(true)
    setShowTypeModal(true)
  }

  const handleCreateType = async (e) => {
    e.preventDefault()
    if (!newTypeName.trim()) return
    try {
      if (isEditingType) {
        await updateVariantType(editingTypeObj.id, newTypeName.trim(), bizId)
        setVariantTypes(prev => prev.map(t => t.id === editingTypeObj.id ? { ...t, name: newTypeName.trim() } : t))
      } else {
        const newType = await createVariantType(newTypeName.trim(), bizId)
        setVariantTypes(prev => [...prev, newType])
      }
      handleCloseTypeModal()
    } catch (error) {
      alert(isEditingType ? 'Error al actualizar categoría' : 'Error al crear el tipo de variante')
    }
  }

  const handleDeleteType = async (type) => {
    if (window.confirm(`¿Estás seguro de eliminar la categoría "${type.name}"? Esto no borrará los valores individuales pero ya no se agruparán bajo este nombre.`)) {
      try {
        await deleteVariantType(type.id, bizId)
        setVariantTypes(prev => prev.filter(t => t.id !== type.id))
      } catch (error) {
        alert('Error al eliminar la categoría')
      }
    }
  }

  const handleOpenValueModal = (typeId, typeName) => {
    setActiveType({ id: typeId, name: typeName })
    setNewValue('')
    setIsEditingValue(false)
    setEditingValueObj(null)
    setShowValueModal(true)
  }

  const handleCloseValueModal = () => {
    setShowValueModal(false)
    setIsEditingValue(false)
    setEditingValueObj(null)
    setNewValue('')
    setActiveType(null)
  }

  const handleOpenEditValueModal = (val, typeName) => {
    setActiveType({ id: val.type, name: typeName })
    setNewValue(val.value)
    setEditingValueObj(val)
    setIsEditingValue(true)
    setShowValueModal(true)
  }

  const handleCreateValue = async (e) => {
    e.preventDefault()
    if (!newValue.trim() || !activeType) return
    try {
      if (isEditingValue) {
        await updateVariantValue(editingValueObj.id, newValue.trim(), bizId)
        setAllVariants(prev => prev.map(v => v.id === editingValueObj.id ? { ...v, value: newValue.trim() } : v))
      } else {
        const newVar = await createVariant(activeType.id, newValue.trim(), bizId)
        setAllVariants(prev => [...prev, newVar])
      }
      handleCloseValueModal()
    } catch (error) {
      alert(isEditingValue ? 'Error al actualizar valor' : 'Error al agregar el valor')
    }
  }

  const handleDeleteValue = async (variant) => {
    if (window.confirm(`¿Eliminar el valor "${variant.value}"?`)) {
      try {
        await deleteVariant(variant.id, bizId)
        setAllVariants(prev => prev.filter(v => v.id !== variant.id))
      } catch (error) {
        alert('Error al eliminar el valor')
      }
    }
  }

  // Agrupar variantes por tipo para la visualización
  const variantsByType = variantTypes.map(type => ({
    ...type,
    values: allVariants.filter(v => v.type === type.id)
  }))

  // También mostrar variantes que no tienen un tipo definido en variant_types (huérfanas)
  // o tipos hardcodeados que tienen valores en firestore
  const legacyTypes = ['colors', 'sizes', 'shoe_size']
  const legacyVariants = legacyTypes.map(typeId => ({
    id: typeId,
    name: typeId === 'colors' ? 'Colores' : typeId === 'sizes' ? 'Talles' : 'Talle de Calzado',
    isLegacy: true,
    values: allVariants.filter(v => v.type === typeId)
  })).filter(t => t.values.length > 0)

  return (
    <div className="product-manager">
      <div className="product-manager-actions-bar">
        <div className="header-actions">
          <button className="btn-primary-blue" onClick={handleOpenTypeModal}>
            <FiPlusCircle style={{ marginRight: '8px' }} /> Nueva variante
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loader"></div>
          <p>Cargando tus variantes...</p>
        </div>
      ) : (
        <div className="sections-grid">
          {/* Categorías dinámicas de Firestore */}
          {variantsByType.map(type => (
            <div key={type.id} className="variant-type-card">
              <div className="type-header">
                <div className="type-title-group">
                  <h3>{type.name}</h3>
                  <span className="type-id">{type.id}</span>
                </div>
                <div className="type-actions" style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="btn-delete-type"
                    onClick={() => handleOpenEditTypeModal(type)}
                    title="Editar nombre"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    className="btn-delete-type danger"
                    onClick={() => handleDeleteType(type)}
                    title="Eliminar categoría"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>

              <div className="values-list">
                {type.values.length > 0 ? (
                  type.values.map(val => (
                    <div key={val.id} className="variant-value-badge">
                      <span>{val.value}</span>
                      <button
                        className="btn-remove-badge"
                        onClick={() => handleOpenEditValueModal(val, type.name)}
                        title="Editar valor"
                      >
                        <FiEdit2 size={12} />
                      </button>
                      <button
                        className="btn-remove-badge danger"
                        onClick={() => handleDeleteValue(val)}
                        title="Eliminar valor"
                      >
                        <FiX />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="empty-values">Sin valores cargados</p>
                )}
              </div>

              <div className="card-actions">
                <button className="btn-add-value" onClick={() => handleOpenValueModal(type.id, type.name)}>
                  <FiPlus /> Agregar Valor
                </button>
              </div>
            </div>
          ))}

          {/* Categorías Legado con valores en Firestore */}
          {legacyVariants.map(type => (
            <div key={type.id} className="variant-type-card legacy">
              <div className="type-header">
                <div className="type-title-group">
                  <h3>{type.name}</h3>
                  <span className="type-id">Sincronizado con Formulario</span>
                </div>
                <FiLayers className="legacy-icon" title="Categoría del sistema" />
              </div>

              <div className="values-list">
                {type.values.map(val => (
                  <div key={val.id} className="variant-value-badge">
                    <span>{val.value}</span>
                    <button
                      className="btn-remove-badge"
                      onClick={() => handleOpenEditValueModal(val, type.name)}
                      title="Editar valor"
                    >
                      <FiEdit2 size={12} />
                    </button>
                    <button
                      className="btn-remove-badge"
                      onClick={() => handleDeleteValue(val)}
                      title="Eliminar valor"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>

              <div className="card-actions">
                <button className="btn-add-value" onClick={() => handleOpenValueModal(type.id, type.name)}>
                  <FiPlus /> Agregar Valor
                </button>
              </div>
            </div>
          ))}

          {variantsByType.length === 0 && legacyVariants.length === 0 && (
            <div className="empty-state">
              <FiBox className="empty-icon" />
              <p>Todavía no tenés variantes personalizadas guardadas.</p>
              <p><small>Las opciones que crees en el formulario de productos aparecerán aquí.</small></p>
            </div>
          )}
        </div>
      )}

      {/* Modal Nueva Categoría */}
      {showTypeModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{isEditingType ? 'Editar variante' : 'Nueva variante'}</h2>
            <form onSubmit={handleCreateType}>
              <div className="form-group">
                <label>Nombre de la categoría</label>
                <input
                  type="text"
                  autoFocus
                  value={newTypeName}
                  onChange={(e) => setNewTypeName(e.target.value)}
                  placeholder="Ej: Materiales, Taco, Diámetro..."
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={handleCloseTypeModal}>
                  Cancelar
                </button>
                <button type="submit" className="premium-btn">
                  {isEditingType ? 'Guardar Cambios' : 'Crear variante'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Nuevo Valor */}
      {showValueModal && (
        <div className="modal-overlay" onClick={handleCloseValueModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2>{isEditingValue ? 'Editar Valor' : 'Nuevo Valor'}</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              {isEditingValue ? 'Modificando' : 'Agregando'} opción para <strong>{activeType?.name}</strong>
            </p>
            <form onSubmit={handleCreateValue}>
              <div className="form-group">
                <label>Valor / Opción</label>
                <input
                  type="text"
                  autoFocus
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="Ej: Cuero, 10cm, Charol..."
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={handleCloseValueModal}>
                  Cancelar
                </button>
                <button type="submit" className="premium-btn">
                  {isEditingValue ? 'Guardar Cambios' : 'Agregar Valor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default VariantManager
