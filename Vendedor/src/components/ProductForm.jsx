import { useState, useEffect, useRef } from 'react'
import './ProductForm.css'
import { uploadImageToCloudinary } from '../services/cloudinaryService'
import { useAuth } from '../context/AuthContext'
import { getCategories, createCategory, addSubCategory, getVariants, createVariant, getVariantTypes, createVariantType, seedVariantsFromJSON } from '../services/firestoreService'
import variantsData from '../../public/variants.json'
import VariantSelector from './VariantSelector'
import { FiTrash2, FiX, FiCheck, FiPlus } from 'react-icons/fi'

function ProductForm({ product, onSave, onCancel, businessId = null }) {
  const { user, business } = useAuth()
  const bizId = businessId || business?.id || null
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    subCategory: '',
    material: '',
    colors: [],          // ahora puede haber múltiples colores
    price: '',
    currency: 'ARS',
    description: '',
    videoUrl: '',        // link externo a video
    inStock: true,
    featured: false,
    madeToOrder: false, // nuevo: producto bajo pedido
    images: [],
    availableSizes: []
  })

  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({})
  const [localImages, setLocalImages] = useState({}) // Track local file objects by their blob URL

  const [categories, setCategories] = useState([]) // fetched from firestore
  const [subCategories, setSubCategories] = useState([])

  const [materials, setMaterials] = useState([])
  const [colors, setColors] = useState([])
  const [sizes, setSizes] = useState([])
  const [videoThumbnail, setVideoThumbnail] = useState(null)
  const [videoError, setVideoError] = useState(null)
  const [availableVariants, setAvailableVariants] = useState([])
  const [showVariantModal, setShowVariantModal] = useState(null) // id of variant being edited
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const fileInputRef = useRef(null)

  // Carga de datos centralizada (Categorías, Variantes de Firestore)

  // cargar categorías y variantes desde Firestore
  useEffect(() => {
    const load = async () => {
      let cats = []
      let vars = []
      let types = []

      // intentar cargar de Firestore con timeout
      try {
        cats = await Promise.race([
          getCategories(bizId),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
        ])
      } catch (catErr) {
        console.warn('No se pudieron cargar categorías:', catErr.message)
      }

      try {
        vars = await Promise.race([
          getVariants(bizId),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
        ])
      } catch (varErr) {
        console.warn('No se pudieron cargar variantes:', varErr.message)
      }

      try {
        types = await Promise.race([
          getVariantTypes(bizId),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
        ])

        // Si no hay tipos en Firestore para este negocio, hacer seed desde el JSON
        if (types.length === 0 && bizId) {
          console.log('No se encontraron variantes en Firestore. Ejecutando seed...');
          await seedVariantsFromJSON(variantsData.data.variants, bizId);
          // Recargar tipos después del seed
          types = await getVariantTypes(bizId);
          vars = await getVariants(bizId);
        }
      } catch (typeErr) {
        console.warn('No se pudieron cargar tipos de variantes:', typeErr.message)
      }

      // separar por tipo
      let matList = vars.filter(v => v.type === 'material').map(v => v.value)
      let colList = vars.filter(v => v.type === 'color').map(v => v.value)
      let sizeList = vars.filter(v => v.type === 'size').map(v => v.value)

      // 1. Inicializar categorías en el estado
      setCategories(cats)
      setMaterials(matList)
      setColors(colList)
      setSizes(sizeList)

      // Integrar todos los tipos de Firestore en availableVariants
      if (types.length > 0) {
        setAvailableVariants(types.map(t => ({
          ...t,
          values: vars.filter(v => v.type === t.id).map(v => ({ label: v.value, value: v.value }))
        })));
      }

      // 2. Si hay un producto, adaptar formData e inicializar subcategorías
      if (product) {
        const adapted = { ...product }
        // ... (resto de la lógica de adaptación igual)

        // Adaptar colores antiguos
        if (adapted.color && !adapted.colors) {
          adapted.colors = [adapted.color]
        }
        delete adapted.color

        // Asegurar que las listas de variantes incluyan los valores del producto
        if (adapted.material && !matList.includes(adapted.material)) matList.push(adapted.material)
        if (adapted.colors) {
          adapted.colors.forEach(c => { if (!colList.includes(c)) colList.push(c) })
        }
        if (adapted.availableSizes) {
          adapted.availableSizes.forEach(sz => { if (!sizeList.includes(sz)) sizeList.push(sz) })
        }

        // Si la categoría del producto no está en la lista de Firestore, agregarla temporalmente
        if (adapted.category && !cats.find(c => c.name === adapted.category)) {
          cats.push({
            id: 'manual-' + Date.now(),
            name: adapted.category,
            subCategories: adapted.subCategory ? [adapted.subCategory] : []
          })
          setCategories([...cats])
        }

        // Cargar subcategorías correspondientes
        if (adapted.category) {
          const catObj = cats.find(c => c.name === adapted.category)
          setSubCategories(catObj ? catObj.subCategories || [] : [])
        }

        setFormData(adapted)
      } else if (cats.length > 0 && !formData.category) {
        // 3. Si es producto nuevo, opcionalmente setear la primera categoría
        // setFormData(prev => ({ ...prev, category: cats[0].name }))
        // setSubCategories(cats[0].subCategories || [])
      }
    }
    load()
  }, [product, bizId])

  // Extraer video ID de YouTube
  const extractYouTubeId = (url) => {
    const regexs = [
      /youtube\.com\/watch\?v=([^&]+)/,
      /youtube\.com\/embed\/([^?]+)/,
      /youtu\.be\/([^?]+)/,
      /youtube\.com\/shorts\/([^?]+)/
    ]
    for (let regex of regexs) {
      const match = url.match(regex)
      if (match) return match[1]
    }
    return null
  }

  // Extraer video ID de Vimeo
  const extractVimeoId = (url) => {
    const regex = /vimeo\.com\/(\d+)/
    const match = url.match(regex)
    return match ? match[1] : null
  }

  // Obtener símbolo de moneda
  const getCurrencySymbol = (currency) => {
    const symbols = {
      'ARS': '$',
      'USD': '$',
      'EUR': '€'
    }
    return symbols[currency] || currency
  }

  // Validar y cargar miniatura del video
  const handleVideoUrlChange = (url) => {
    setVideoError(null)
    setVideoThumbnail(null)

    if (!url) {
      setFormData(prev => ({ ...prev, videoUrl: '' }))
      return
    }

    const youtubeId = extractYouTubeId(url)
    const vimeoId = extractVimeoId(url)

    if (youtubeId) {
      setVideoThumbnail(`https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`)
      setFormData(prev => ({ ...prev, videoUrl: url }))
    } else if (vimeoId) {
      // Para Vimeo usamos una API para obtener la miniatura
      fetch(`https://vimeo.com/api/v2/video/${vimeoId}.json`)
        .then(res => res.json())
        .then(data => {
          if (data[0]?.thumbnail_large) {
            setVideoThumbnail(data[0].thumbnail_large)
            setFormData(prev => ({ ...prev, videoUrl: url }))
          } else {
            setVideoError('No se pudo cargar la miniatura de Vimeo')
          }
        })
        .catch(() => {
          setVideoError('URL de Vimeo no válida')
        })
    } else {
      setVideoError('Por favor ingresa una URL válida de YouTube o Vimeo')
      setFormData(prev => ({ ...prev, videoUrl: '' }))
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    // Manejo especial para videoUrl
    if (name === 'videoUrl') {
      handleVideoUrlChange(value)
      return
    }

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    if (name === 'category') {
      const catObj = categories.find(c => c.name === value)
      setSubCategories(catObj ? catObj.subCategories || [] : [])
      setFormData(prev => ({ ...prev, subCategory: '' }))
    }
  }

  const handleImageChange = (e) => {
    const files = e.target.files
    if (!files.length) return

    const newImages = [...formData.images]
    const newLocalImages = { ...localImages }

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      // Crear URL local de la imagen sin subirla
      const blobUrl = URL.createObjectURL(file)
      newImages.push(blobUrl)
      newLocalImages[blobUrl] = file // Store file object for later upload
    }

    setFormData(prev => ({
      ...prev,
      images: newImages
    }))
    setLocalImages(newLocalImages)
  }

  const [dragging, setDragging] = useState(false)

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = () => {
    setDragging(false)
  }
  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const files = e.dataTransfer.files
    if (!files.length) return

    const newImages = [...formData.images]
    const newLocalImages = { ...localImages }

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (!file.type.startsWith('image/')) continue

      // Crear URL local de la imagen sin subirla
      const blobUrl = URL.createObjectURL(file)
      newImages.push(blobUrl)
      newLocalImages[blobUrl] = file // Store file object for later upload
    }

    setFormData(prev => ({
      ...prev,
      images: newImages
    }))
    setLocalImages(newLocalImages)
  }

  const removeImage = (index) => {
    const imgToRemove = formData.images[index]
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
    // Limpiar blob URL si existe
    if (localImages[imgToRemove]) {
      URL.revokeObjectURL(imgToRemove)
      const { [imgToRemove]: _, ...rest } = localImages
      setLocalImages(rest)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name || !formData.price) {
      alert('Por favor completa los campos requeridos')
      return
    }

    // Subir imágenes locales antes de guardar
    if (Object.keys(localImages).length > 0) {
      setUploading(true)
      const userId = user?.uid || 'admin'
      const uploadedImages = [...formData.images]
      const newLocalImages = { ...localImages }

      for (const [blobUrl, file] of Object.entries(localImages)) {
        try {
          const identifier = product?.id || Date.now().toString()
          const imageUrl = await uploadImageToCloudinary(
            file,
            userId,
            formData.name,
            identifier,
            business?.slug || business?.name || 'Mi-tienda-2026'
          )

          // Reemplazar blob URL con URL de Cloudinary
          const index = uploadedImages.indexOf(blobUrl)
          if (index !== -1) {
            uploadedImages[index] = imageUrl
          }

          // Limpiar local image
          delete newLocalImages[blobUrl]
          URL.revokeObjectURL(blobUrl)
        } catch (error) {
          console.error('Error al subir imagen:', error)
          alert(`Error al subir imagen: ${error.message}`)
          setUploading(false)
          return
        }
      }

      setFormData(prev => ({
        ...prev,
        images: uploadedImages
      }))
      setLocalImages(newLocalImages)
      setUploading(false)
    }

    // Guardar producto con imágenes subidas
    onSave(formData)
  }

  return (
    <div className="product-form-container">
      <form className="product-form" onSubmit={handleSubmit}>

        {/* Modal de Categorías */}
        {showCategoryModal && (
          <div className="modal-overlay" onClick={() => setShowCategoryModal(false)}>
            <div className="variant-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Seleccionar Categoría</h3>
                <button type="button" className="btn-close-modal" onClick={() => setShowCategoryModal(false)}>
                  <FiX />
                </button>
              </div>
              <div className="modal-body">
                <div className="category-modal-content">
                  <div className="options-grid">
                    {categories.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        className={`option-btn ${formData.category === cat.name ? 'active' : ''}`}
                        onClick={() => {
                          setFormData(prev => ({ ...prev, category: cat.name, subCategory: '' }));
                          const catObj = categories.find(c => c.name === cat.name);
                          setSubCategories(catObj ? catObj.subCategories || [] : []);
                        }}
                      >
                        <span>{cat.name}</span>
                        {formData.category === cat.name && <FiCheck className="check-icon" />}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="option-btn add-new-btn"
                      onClick={async () => {
                        const name = prompt('Nombre de la nueva categoría:');
                        if (name) {
                          const newCat = await createCategory(name, bizId);
                          setCategories(prev => [...prev, newCat]);
                          setFormData(prev => ({ ...prev, category: newCat.name, subCategory: '' }));
                          setSubCategories([]);
                        }
                      }}
                    >
                      <FiPlus /> Nueva
                    </button>
                  </div>

                  {formData.category && (
                    <div className="subcategory-section">
                      <h4 className="section-subtitle">Subcategoría (opcional)</h4>
                      <div className="options-grid">
                        {subCategories.map(sub => (
                          <button
                            key={sub}
                            type="button"
                            className={`option-btn ${formData.subCategory === sub ? 'active' : ''}`}
                            onClick={() => setFormData(prev => ({ ...prev, subCategory: sub }))}
                          >
                            <span>{sub}</span>
                            {formData.subCategory === sub && <FiCheck className="check-icon" />}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="option-btn add-new-btn"
                          onClick={async () => {
                            const sub = prompt('Nombre de la subcategoría:');
                            if (sub) {
                              const catObj = categories.find(c => c.name === formData.category);
                              if (catObj) {
                                await addSubCategory(catObj.id, sub, bizId);
                                const updated = { ...catObj, subCategories: [...(catObj.subCategories || []), sub] };
                                setCategories(prev => prev.map(c => c.id === catObj.id ? updated : c));
                                setSubCategories(updated.subCategories);
                                setFormData(prev => ({ ...prev, subCategory: sub }));
                              }
                            }
                          }}
                        >
                          <FiPlus /> Nueva
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="premium-btn" onClick={() => setShowCategoryModal(false)}>Listo</button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Selección */}
        {showVariantModal && (
          <div className="modal-overlay" onClick={() => setShowVariantModal(null)}>
            <div className="variant-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Seleccionar {availableVariants.find(v => v.id === showVariantModal)?.name}</h3>
                <button type="button" className="btn-close-modal" onClick={() => setShowVariantModal(null)}>
                  <FiX />
                </button>
              </div>
              <div className="modal-body">
                <div className="options-grid">
                  {availableVariants.find(v => v.id === showVariantModal)?.values.map(option => {
                    const field = showVariantModal === 'colors' ? 'colors' :
                      showVariantModal === 'sizes' ? 'availableSizes' :
                        showVariantModal === 'shoe_size' ? 'shoe_size' : showVariantModal;
                    const isSelected = formData[field]?.includes(option.value);

                    return (
                      <button
                        key={option.value}
                        type="button"
                        className={`option-btn ${isSelected ? 'active' : ''}`}
                        onClick={() => {
                          const newArray = isSelected
                            ? formData[field].filter(v => v !== option.value)
                            : [...(formData[field] || []), option.value];
                          setFormData(prev => ({ ...prev, [field]: newArray }));
                        }}
                      >
                        {showVariantModal === 'colors' && option.hex && (
                          <span className="option-color-dot" style={{ backgroundColor: option.hex }}></span>
                        )}
                        <span>{option.label}</span>
                        {isSelected && <FiCheck className="check-icon" />}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    className="option-btn add-new-btn"
                    onClick={async () => {
                      const variantName = availableVariants.find(v => v.id === showVariantModal)?.name || 'esta variante';
                      const customValue = prompt(`Ingresá un nuevo valor para ${variantName}:`);

                      if (customValue) {
                        const field = showVariantModal === 'colors' ? 'colors' :
                          showVariantModal === 'sizes' ? 'availableSizes' :
                            showVariantModal === 'shoe_size' ? 'shoe_size' : showVariantModal;

                        // Guardar en Firestore para que esté disponible siempre
                        try {
                          const newVar = await createVariant(showVariantModal, customValue, bizId);

                          // Actualizar la lista de opciones disponibles en el estado para que aparezca el check
                          setAvailableVariants(prev => prev.map(v =>
                            v.id === showVariantModal
                              ? { ...v, values: [...v.values, { label: customValue, value: customValue }] }
                              : v
                          ));

                          setFormData(prev => ({
                            ...prev,
                            [field]: [...(formData[field] || []), customValue]
                          }));
                        } catch (err) {
                          console.error('Error al guardar nueva variante:', err);
                          // Fallback: solo local
                          setFormData(prev => ({
                            ...prev,
                            [field]: [...(formData[field] || []), customValue]
                          }));
                        }
                      }
                    }}
                  >
                    <FiPlus /> Nuevo Valor
                  </button>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="premium-btn" onClick={() => setShowVariantModal(null)}>Listo</button>
              </div>
            </div>
          </div>
        )}

        {/* caja Nombre + Descripción */}
        <div className="form-box">
          <div className="form-group">
            <label>Nombre del Producto *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Descripción</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
            />
          </div>
        </div>

        {/* caja Fotos y Videos */}
        <div className="form-box">
          <div className="form-group">
            <label>Imágenes ({formData.images.length})</label>
            <div
              className={`file-drop-zone ${dragging ? 'dragging' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                id="product-images"
                ref={fileInputRef}
              />
              <label htmlFor="product-images" className="file-drop-label">
                📁 Arrastra imágenes aquí o haz clic para seleccionar
              </label>
              <small className="file-formats-hint">Tamaño mínimo recomendado: 1024px / Formatos recomendados: WEBP, PNG, JPEG o GIF</small>
            </div>
            <div className="image-list">
              {formData.images.map((img, idx) => (
                <div key={idx} className="image-item">
                  <div className="image-preview">
                    <img src={img} alt={`Producto ${idx + 1}`} />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="btn-remove-image"
                      title="Eliminar imagen"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Link para video externo (opcional)</label>
            <small>Pegá un link de Youtube o de Vimeo sobre tu producto</small>
            <input
              type="url"
              name="videoUrl"
              value={formData.videoUrl}
              onChange={handleChange}
              placeholder="https://..."
            />
            {videoError && (
              <small className="video-error">❌ {videoError}</small>
            )}
            {videoThumbnail && (
              <div className="video-thumbnail-preview">
                <img src={videoThumbnail} alt="Miniatura del video" />
                <small className="video-success">✅ Video validado</small>
              </div>
            )}
          </div>
        </div>

        {/* caja Precio */}
        <div className="form-box">
          <div className="price-section">
            <div className="price-group">
              <label>Precio *</label>
              <div className="price-input-wrapper">
                <span className="list-price-symbol">{getCurrencySymbol(formData.currency)}</span>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="price-group">
              <label>Moneda</label>
              <select
                name="currency"
                value={formData.currency}
                onChange={handleChange}
              >
                <option value="ARS">ARS (Pesos Argentinos)</option>
                <option value="USD">USD (Dólares)</option>
                <option value="EUR">EUR (Euros)</option>
              </select>
            </div>
          </div>
        </div>

        <VariantSelector
          title="Categorías"
          description="Seleccioná la categoría principal de tu producto"
          selectedItems={formData.category ? (formData.subCategory ? [formData.category, formData.subCategory] : [formData.category]) : []}
          onAddClick={() => setShowCategoryModal(true)}
          onRemoveItem={(item) => {
            if (item === formData.subCategory) {
              setFormData(prev => ({ ...prev, subCategory: '' }));
            } else {
              setFormData(prev => ({ ...prev, category: '', subCategory: '' }));
            }
          }}
        />

        <div className="form-box variants-section-box">
          <div className="box-header">
            <div className="header-info">
              <h4 className="box-title">Variantes del Producto</h4>
              <p className="box-subtitle">Agregá colores, talles, materiales, etc.</p>
            </div>
          </div>

          <div className="variants-grid">
            {availableVariants.map(variant => {
              const field = variant.id === 'colors' ? 'colors' :
                variant.id === 'sizes' ? 'availableSizes' :
                  variant.id === 'shoe_size' ? 'shoe_size' : variant.id;

              const isVisible = (formData[field]?.length > 0 || showVariantModal === variant.id);

              if (!isVisible) return null;

              return (
                <VariantSelector
                  key={variant.id}
                  title={variant.name}
                  description={variant.id === 'colors' ? "Elegí los colores disponibles" :
                    variant.id === 'sizes' ? "Elegí los talles disponibles" :
                      variant.id === 'shoe_size' ? "Talles de calzado" : `Opciones de ${variant.name}`}
                  variantType={variant.type === 'color' ? 'color' : 'generic'}
                  selectedItems={Array.isArray(formData[field]) ? formData[field] : (formData[field] ? [formData[field]] : [])}
                  availableOptions={variant.values || []}
                  onAddClick={() => setShowVariantModal(variant.id)}
                  onRemoveItem={(val) => {
                    const newArray = (formData[field] || []).filter(v => v !== val);
                    setFormData(prev => ({ ...prev, [field]: newArray }));
                  }}
                />
              );
            })}
          </div>

          {/* Botón para añadir tipos de variantes no activas */}
          <div className="add-variant-types">
            {availableVariants.map(variant => {
              const field = variant.id === 'colors' ? 'colors' :
                variant.id === 'sizes' ? 'availableSizes' :
                  variant.id === 'shoe_size' ? 'shoe_size' : variant.id;

              if (formData[field]?.length > 0) return null;

              return (
                <button key={variant.id} type="button" className="add-type-btn" onClick={() => setShowVariantModal(variant.id)}>
                  <FiPlus /> Agregar {variant.name}
                </button>
              );
            })}

            {/* Botón para crear una NUEVA categoría de variante */}
            <button
              type="button"
              className="add-type-btn create-new-type"
              onClick={async () => {
                const name = prompt('¿Qué tipo de variante querés agregar? (ej: Materiales, Taco, Textura)');
                if (name) {
                  const newType = await createVariantType(name, bizId);
                  setAvailableVariants(prev => [...prev, {
                    ...newType,
                    values: []
                  }]);
                  setShowVariantModal(newType.id);
                }
              }}
            >
              <FiPlus /> Nueva Sección
            </button>
          </div>
        </div>

        <div className="form-box">
          <div className="form-checkboxes">
            <label>
              <input
                type="checkbox"
                name="inStock"
                checked={formData.inStock}
                onChange={handleChange}
              />
              En Stock
            </label>
            <label>
              <input
                type="checkbox"
                name="featured"
                checked={formData.featured}
                onChange={handleChange}
              />
              Destacado
            </label>
            <label>
              <input
                type="checkbox"
                name="madeToOrder"
                checked={formData.madeToOrder}
                onChange={handleChange}
              />
              A pedido (madeToOrder)
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-save">
              {product ? 'Guardar Cambios' : 'Crear Producto'}
            </button>
            <button type="button" className="btn-cancel" onClick={onCancel}>
              Cancelar
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}


export default ProductForm
