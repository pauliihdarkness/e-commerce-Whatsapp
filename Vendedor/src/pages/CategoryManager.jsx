import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getCategories,
  createCategory,
  deleteCategory,
  addSubCategory,
  removeSubCategory
} from '../services/firestoreService'
import { FiPlus, FiTrash2, FiChevronDown, FiChevronUp, FiX, FiCheck, FiFolder, FiEdit2, FiPlusCircle } from 'react-icons/fi'
import './CategoryManager.css'

const CategoryManager = () => {
  const { business } = useAuth()
  const businessId = business?.id || null
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)

  // Modales y estados de formulario
  const [showAddModal, setShowAddModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [newCatName, setNewCatName] = useState('')
  const [subInputs, setSubInputs] = useState({}) // { catId: 'valor' }

  useEffect(() => {
    if (businessId) {
      loadCategories()
    }
  }, [businessId])

  const loadCategories = async () => {
    setLoading(true)
    try {
      const data = await getCategories(businessId)
      setCategories(data)
    } catch (error) {
      console.error('Error al cargar categorías:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenAddModal = () => {
    setNewCatName('')
    setIsEditing(false)
    setEditingId(null)
    setShowAddModal(true)
  }

  const handleCloseModal = () => {
    setShowAddModal(false)
    setIsEditing(false)
    setEditingId(null)
    setNewCatName('')
  }

  const handleCreateCategory = async (e) => {
    e.preventDefault()
    if (!newCatName.trim()) return
    try {
      if (isEditing) {
        await updateCategory(editingId, newCatName.trim(), businessId)
      } else {
        await createCategory(newCatName.trim(), businessId)
      }
      handleCloseModal()
      loadCategories()
    } catch (error) {
      alert(isEditing ? 'Error al actualizar categoría' : 'Error al crear categoría')
    }
  }

  const handleEditCategory = (cat, e) => {
    e.stopPropagation()
    setNewCatName(cat.name)
    setEditingId(cat.id)
    setIsEditing(true)
    setShowAddModal(true)
  }

  const handleDeleteCategory = async (id, e) => {
    e.stopPropagation()
    if (!window.confirm('¿Estás seguro de eliminar esta categoría y todas sus subcategorías?')) return
    try {
      await deleteCategory(id, businessId)
      loadCategories()
    } catch (error) {
      alert('Error al eliminar')
    }
  }

  const handleAddSub = async (catId) => {
    const value = subInputs[catId]
    if (!value?.trim()) return
    try {
      await addSubCategory(catId, value.trim(), businessId)
      setSubInputs({ ...subInputs, [catId]: '' })
      loadCategories()
    } catch (error) {
      alert('Error al agregar subcategoría')
    }
  }

  const handleRemoveSub = async (catId, subName) => {
    try {
      await removeSubCategory(catId, subName, businessId)
      loadCategories()
    } catch (error) {
      alert('Error al eliminar subcategoría')
    }
  }

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id)
  }

  if (loading && categories.length === 0) {
    return <div className="category-manager-container">Cargando categorías...</div>
  }

  return (
    <div className="product-manager">
      <div className="product-manager-actions-bar">
        <div className="header-actions">
          <button className="btn-primary-blue" onClick={handleOpenAddModal}>
            <FiPlusCircle style={{ marginRight: '8px' }} /> Nueva Categoría
          </button>
        </div>
      </div>

      <div className="categories-list">
        {categories.length === 0 ? (
          <div className="empty-state">
            <FiFolder size={48} color="#cbd5e1" />
            <h3>No hay categorías creadas</h3>
            <p>Empezá agregando una categoría principal para tus productos.</p>
          </div>
        ) : (
          categories.map(cat => (
            <div key={cat.id} className="category-card">
              <div className="category-main" onClick={() => toggleExpand(cat.id)}>
                <div className="category-info">
                  <h3>{cat.name}</h3>
                  <span>{cat.subCategories?.length || 0} subcategorías</span>
                </div>
                <div className="category-actions">
                  <button
                    className="action-btn edit-btn"
                    onClick={(e) => handleEditCategory(cat, e)}
                    title="Editar nombre"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    className="action-btn delete-btn"
                    onClick={(e) => handleDeleteCategory(cat.id, e)}
                    title="Eliminar categoría"
                  >
                    <FiTrash2 />
                  </button>
                  <button className="action-btn">
                    {expandedId === cat.id ? <FiChevronUp /> : <FiChevronDown />}
                  </button>
                </div>
              </div>

              {expandedId === cat.id && (
                <div className="subcategories-panel">
                  <div className="subcategories-grid">
                    {cat.subCategories?.map(sub => (
                      <div key={sub} className="subcategory-tag">
                        {sub}
                        <button
                          className="remove-sub-btn"
                          onClick={() => handleRemoveSub(cat.id, sub)}
                        >
                          <FiX size={14} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="sub-input-container">
                    <input
                      type="text"
                      placeholder="Nueva subcategoría..."
                      value={subInputs[cat.id] || ''}
                      onChange={(e) => setSubInputs({ ...subInputs, [cat.id]: e.target.value })}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddSub(cat.id)}
                    />
                    <button className="action-btn" onClick={() => handleAddSub(cat.id)}>
                      <FiCheck color="var(--primary-color)" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{isEditing ? 'Editar Categoría' : 'Nueva Categoría'}</h2>
            <form onSubmit={handleCreateCategory}>
              <div className="form-group">
                <label>Nombre de la categoría</label>
                <input
                  type="text"
                  autoFocus
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Ej: CALZADO, ACCESORIOS..."
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>
                  Cancelar
                </button>
                <button type="submit" className="premium-btn">
                  {isEditing ? 'Guardar Cambios' : 'Crear Categoría'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default CategoryManager
