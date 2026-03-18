import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { uploadImageToCloudinary } from '../services/cloudinaryService'
import { updateBusiness } from '../services/firestoreService'
import { FiUser, FiShare2, FiLayers, FiSettings, FiCheck, FiChevronRight, FiCamera, FiExternalLink } from 'react-icons/fi'
import './Profile.css'

function Profile() {
  const { user, business, loading, updateBusinessContext } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [bizForm, setBizForm] = useState({
    name: '',
    slug: '',
    description: '',
    whatsapp: '',
    instagram: '',
    tiktok: '',
    telegram: '',
    email: '',
    primaryColor: '#000000',
    secondaryColor: '#ffffff',
    logo: '',
    banner: '',
    address: '',
    city: '',
    province: '',
    country: 'Argentina',
    showAddress: true
  })
  const [localLogo, setLocalLogo] = useState(null)
  const [localBanner, setLocalBanner] = useState(null)
  const [saving, setSaving] = useState(false)

  const [suggestions, setSuggestions] = useState([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)

  const [citySuggestions, setCitySuggestions] = useState([])
  const [loadingCity, setLoadingCity] = useState(false)
  const [showCitySugs, setShowCitySugs] = useState(false)

  const [provSuggestions, setProvSuggestions] = useState([])
  const [loadingProv, setLoadingProv] = useState(false)
  const [showProvSugs, setShowProvSugs] = useState(false)

  const fileInputRef = useRef(null)
  const bannerInputRef = useRef(null)
  const suggestionsRef = useRef(null)
  const cityRef = useRef(null)
  const provRef = useRef(null)

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '')
    }
  }, [user])

  useEffect(() => {
    if (business) {
      setBizForm({
        name: business.name || '',
        slug: business.slug || '',
        description: business.description || '',
        whatsapp: business.contact?.whatsapp || '',
        instagram: business.contact?.instagram || '',
        tiktok: business.contact?.tiktok || '',
        telegram: business.contact?.telegram || '',
        email: business.contact?.email || '',
        primaryColor: business.theme?.primaryColor || '#000000',
        secondaryColor: business.theme?.secondaryColor || '#ffffff',
        logo: business.logo || '',
        banner: business.banner || '',
        address: business.address || '',
        city: business.city || '',
        province: business.province || '',
        country: business.country || 'Argentina',
        showAddress: business.showAddress !== false
      })
    }
  }, [business])

  const handleLogoClick = () => {
    fileInputRef.current.click()
  }

  const handleBannerClick = () => {
    bannerInputRef.current.click()
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const blobUrl = URL.createObjectURL(file)
      setLocalLogo({ file, blobUrl })
    }
  }

  const handleBannerFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const blobUrl = URL.createObjectURL(file)
      setLocalBanner({ file, blobUrl })
    }
  }

  const handleNameChange = (e) => {
    setDisplayName(e.target.value)
  }

  const handleBizChange = (e) => {
    let { name, value } = e.target

    if (name === 'slug') {
      value = value.toLowerCase()
    }

    setBizForm(prev => ({ ...prev, [name]: value }))

    // Lógica básica de autocompletado según el campo
    if (name === 'address' && value.length > 3) {
      searchAddress(value)
    } else if (name === 'city' && value.length > 2) {
      searchCity(value)
    } else if (name === 'province' && value.length > 2) {
      searchProvince(value)
    } else {
      // Limpiar sugerencias si el texto es corto
      if (name === 'address') { setSuggestions([]); setShowSuggestions(false); }
      if (name === 'city') { setCitySuggestions([]); setShowCitySugs(false); }
      if (name === 'province') { setProvSuggestions([]); setShowProvSugs(false); }
    }
  }

  const searchCity = async (query) => {
    setLoadingCity(true)
    try {
      const response = await fetch(`https://apis.datos.gob.ar/georef/api/localidades?nombre=${encodeURIComponent(query)}&max=5`)
      const data = await response.json()
      if (data.localidades) {
        setCitySuggestions(data.localidades)
        setShowCitySugs(true)
      }
    } catch (err) { console.error(err) } finally { setLoadingCity(false) }
  }

  const searchProvince = async (query) => {
    setLoadingProv(true)
    try {
      const response = await fetch(`https://apis.datos.gob.ar/georef/api/provincias?nombre=${encodeURIComponent(query)}&max=5`)
      const data = await response.json()
      if (data.provincias) {
        setProvSuggestions(data.provincias)
        setShowProvSugs(true)
      }
    } catch (err) { console.error(err) } finally { setLoadingProv(false) }
  }

  const searchAddress = async (query) => {
    setLoadingSuggestions(true)
    try {
      const response = await fetch(`https://apis.datos.gob.ar/georef/api/direcciones?direccion=${encodeURIComponent(query)}&max=5`)
      const data = await response.json()
      if (data.direcciones) {
        setSuggestions(data.direcciones)
        setShowSuggestions(true)
      }
    } catch (err) {
      console.error('Error buscando dirección:', err)
    } finally {
      setLoadingSuggestions(false)
    }
  }

  const handleSelectSuggestion = (sug) => {
    setBizForm(prev => ({
      ...prev,
      address: sug.calle.nombre + (sug.altura.valor ? ` ${sug.altura.valor}` : ''),
      city: sug.localidad_censal?.nombre || sug.departamento?.nombre || '',
      province: sug.provincia?.nombre || '',
      country: 'Argentina'
    }))
    setSuggestions([])
    setShowSuggestions(false)
  }

  const handleSelectCity = (sug) => {
    setBizForm(prev => ({ ...prev, city: sug.nombre }))
    setCitySuggestions([])
    setShowCitySugs(false)
  }

  const handleSelectProv = (sug) => {
    setBizForm(prev => ({ ...prev, province: sug.nombre }))
    setProvSuggestions([])
    setShowProvSugs(false)
  }

  // Cerrar sugerencias al hacer clic afuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
      if (cityRef.current && !cityRef.current.contains(event.target)) {
        setShowCitySugs(false)
      }
      if (provRef.current && !provRef.current.contains(event.target)) {
        setShowProvSugs(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      let finalLogo = bizForm.logo
      let finalBanner = bizForm.banner

      const userId = user?.uid || 'admin'
      const bizSlug = (bizForm.slug || 'mi-tienda').toLowerCase()

      // Subir logo si hay uno nuevo local
      if (localLogo) {
        finalLogo = await uploadImageToCloudinary(
          localLogo.file,
          userId,
          'logo-negocio',
          'branding',
          bizSlug,
          'profile'
        )
      }

      // Subir banner si hay uno nuevo local
      if (localBanner) {
        finalBanner = await uploadImageToCloudinary(
          localBanner.file,
          userId,
          'banner-negocio',
          'branding',
          bizSlug,
          'profile'
        )
      }

      // Persistencia real en Firestore
      const updateData = {
        name: bizForm.name,
        slug: bizForm.slug.toLowerCase(),
        description: bizForm.description,
        logo: finalLogo,
        banner: finalBanner,
        address: bizForm.address,
        city: bizForm.city,
        province: bizForm.province,
        country: bizForm.country,
        showAddress: bizForm.showAddress,
        contact: {
          whatsapp: bizForm.whatsapp,
          instagram: bizForm.instagram,
          tiktok: bizForm.tiktok,
          telegram: bizForm.telegram,
          email: bizForm.email
        },
        theme: {
          primaryColor: bizForm.primaryColor,
          secondaryColor: bizForm.secondaryColor
        }
      }

      await updateBusiness(business.id, updateData)
      updateBusinessContext(updateData)

      alert('¡Perfil actualizado con éxito! ✨')

      // Limpiar blobs si se subió con éxito
      if (localLogo) {
        URL.revokeObjectURL(localLogo.blobUrl)
        setLocalLogo(null)
      }
      if (localBanner) {
        URL.revokeObjectURL(localBanner.blobUrl)
        setLocalBanner(null)
      }

      setBizForm(prev => ({ ...prev, logo: finalLogo, banner: finalBanner }))
    } catch (error) {
      console.error('Error al guardar perfil:', error)
      alert('Error al guardar los cambios: ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="loading-container">Cargando perfil de negocio...</div>
  }

  const BASE_URL = import.meta.env.VITE_URL_DOMINIO || window.location.origin
  const baseHost = new URL(BASE_URL).host // e.g., localhost:5174 (includes port)

  // Construir URL con subdominio
  const buildSubdomainURL = (slug) => {
    const protocol = new URL(BASE_URL).protocol
    return `${protocol}//${slug}.${baseHost}`
  }

  if (!user) {
    return <div className="profile-container">Inicia sesión para ver tu perfil</div>
  }

  return (
    <div className="profile-page-container">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        style={{ display: 'none' }}
      />
      <input
        type="file"
        ref={bannerInputRef}
        onChange={handleBannerFileChange}
        accept="image/*"
        style={{ display: 'none' }}
      />

      <div
        className="profile-header-banner"
        style={localBanner ? { backgroundImage: `url(${localBanner.blobUrl})` } : bizForm.banner ? { backgroundImage: `url(${bizForm.banner})` } : {}}
      >
        <div className="banner-actions">
          <button type="button" className="change-banner-btn" onClick={handleBannerClick}>
            <FiCamera /> Cambiar Portada
          </button>
          {bizForm.slug && (
            <>
              <a
                href={`${buildSubdomainURL(bizForm.slug)}/p/${bizForm.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="view-public-btn"
              >
                <FiExternalLink /> Ver Perfil
              </a>
              <a
                href={`${buildSubdomainURL(bizForm.slug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="view-public-btn"
                style={{ marginLeft: '0.5rem' }}
              >
                <FiExternalLink /> Ver Catálogo
              </a>
            </>
          )}
        </div>
        <div className="profile-banner-content">
          <div className="business-logo-wrapper clickable" onClick={handleLogoClick}>
            <div className="logo-placeholder">
              {localLogo ? (
                <img src={localLogo.blobUrl} alt="Preview" className="logo-preview-img" />
              ) : bizForm.logo ? (
                <img src={bizForm.logo} alt="Logo" className="logo-preview-img" />
              ) : (
                bizForm.name?.charAt(0).toUpperCase() || <FiUser />
              )}
              <div className="camera-overlay">
                <FiCamera />
              </div>
            </div>
          </div>
          <div className="banner-text">
            <h1>{bizForm.name || 'Mi Negocio'}</h1>
            <p className="banner-slug">@{bizForm.slug || 'slug'}</p>
          </div>
        </div>
      </div>

      <form className="profile-modern-form" onSubmit={handleSave}>
        <div className="profile-cards-grid">
          {/* Card: Información General */}
          <div className="profile-card">
            <div className="card-header">
              <FiUser className="card-icon" />
              <h3>Información General</h3>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label>Nombre del Negocio</label>
                <input
                  name="name"
                  value={bizForm.name}
                  onChange={handleBizChange}
                  placeholder="Ej: Mi Tienda Online"
                />
              </div>
              <div className="form-group">
                <label>URL Amigable (Slug)</label>
                <div className="slug-input-wrapper">
                  <span className="slug-prefix">
                    {bizForm.slug || '(slug)'}.{baseHost}/
                  </span>
                </div>
                <input name="slug" value={bizForm.slug} onChange={handleBizChange} placeholder="Ej: pauladark" />
              </div>
              <div className="form-group">
                <label>Descripción del Negocio</label>
                <textarea
                  name="description"
                  value={bizForm.description}
                  onChange={handleBizChange}
                  placeholder="Contanos de qué trata tu tienda..."
                  rows="3"
                />
              </div>

              <div className="location-grid">
                <div className="form-group full-width" style={{ position: 'relative' }}>
                  <div className="label-with-switch">
                    <label>Dirección</label>
                    <label className="switch-container">
                      <span className="switch-label">{bizForm.showAddress ? 'Pública' : 'Oculta'}</span>
                      <input
                        type="checkbox"
                        name="showAddress"
                        checked={bizForm.showAddress}
                        onChange={(e) => setBizForm(prev => ({ ...prev, showAddress: e.target.checked }))}
                      />
                      <span className="switch-slider"></span>
                    </label>
                  </div>
                  <input
                    name="address"
                    value={bizForm.address}
                    onChange={handleBizChange}
                    placeholder="Av. Santa Fe 1234"
                    autoComplete="off"
                  />
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="suggestions-dropdown" ref={suggestionsRef}>
                      {suggestions.map((sug, idx) => (
                        <div
                          key={idx}
                          className="suggestion-item"
                          onClick={() => handleSelectSuggestion(sug)}
                        >
                          <span className="sug-main">{sug.nomenclatura}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {loadingSuggestions && <div className="loading-dots-small">Buscando...</div>}
                </div>
                <div className="form-group" style={{ position: 'relative' }}>
                  <label>Localidad</label>
                  <input
                    name="city"
                    value={bizForm.city}
                    onChange={handleBizChange}
                    placeholder="Ciudad"
                    autoComplete="off"
                  />
                  {showCitySugs && citySuggestions.length > 0 && (
                    <div className="suggestions-dropdown" ref={cityRef}>
                      {citySuggestions.map((sug, idx) => (
                        <div
                          key={idx}
                          className="suggestion-item"
                          onClick={() => handleSelectCity(sug)}
                        >
                          <span className="sug-main">{sug.nombre}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {loadingCity && <div className="loading-dots-small">...</div>}
                </div>
                <div className="form-group" style={{ position: 'relative' }}>
                  <label>Provincia</label>
                  <input
                    name="province"
                    value={bizForm.province}
                    onChange={handleBizChange}
                    placeholder="Provincia"
                    autoComplete="off"
                  />
                  {showProvSugs && provSuggestions.length > 0 && (
                    <div className="suggestions-dropdown" ref={provRef}>
                      {provSuggestions.map((sug, idx) => (
                        <div
                          key={idx}
                          className="suggestion-item"
                          onClick={() => handleSelectProv(sug)}
                        >
                          <span className="sug-main">{sug.nombre}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {loadingProv && <div className="loading-dots-small">...</div>}
                </div>
                <div className="form-group">
                  <label>País</label>
                  <input name="country" value={bizForm.country} onChange={handleBizChange} placeholder="País" />
                </div>
              </div>
            </div>
          </div>

          {/* Card: Contacto y Redes */}
          <div className="profile-card">
            <div className="card-header">
              <FiShare2 className="card-icon" />
              <h3>Contacto y Redes</h3>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label>WhatsApp (Link directo)</label>
                <input name="whatsapp" value={bizForm.whatsapp} onChange={handleBizChange} placeholder="+54 9 11 ..." />
              </div>
              <div className="form-group">
                <label>Telegram (Usuario o Link)</label>
                <input name="telegram" value={bizForm.telegram} onChange={handleBizChange} placeholder="@usuario_telegram" />
              </div>
              <div className="form-group">
                <label>Usuario de Instagram</label>
                <input name="instagram" value={bizForm.instagram} onChange={handleBizChange} placeholder="@tu.marca" />
              </div>
              <div className="form-group">
                <label>TikTok</label>
                <input name="tiktok" value={bizForm.tiktok} onChange={handleBizChange} placeholder="@tu.tiktok" />
              </div>
              <div className="form-group">
                <label>Email de contacto público</label>
                <input type="email" name="email" value={bizForm.email} onChange={handleBizChange} placeholder="hola@tienda.com" />
              </div>
            </div>
          </div>

          {/* Card: Identidad Visual */}
          <div className="profile-card identity-card">
            <div className="card-header">
              <FiLayers className="card-icon" />
              <h3>Identidad de Marca</h3>
            </div>
            <div className="card-body">
              <div className="color-selectors-row">
                <div className="color-group">
                  <label>Color Primario</label>
                  <div className="color-preview-wrapper" style={{ backgroundColor: bizForm.primaryColor }}>
                    <input type="color" name="primaryColor" value={bizForm.primaryColor} onChange={handleBizChange} />
                  </div>
                  <span className="color-hex">{bizForm.primaryColor}</span>
                </div>
                <div className="color-group">
                  <label>Color Secundario</label>
                  <div className="color-preview-wrapper" style={{ backgroundColor: bizForm.secondaryColor }}>
                    <input type="color" name="secondaryColor" value={bizForm.secondaryColor} onChange={handleBizChange} />
                  </div>
                  <span className="color-hex">{bizForm.secondaryColor}</span>
                </div>
              </div>
              <div className="theme-preview">
                <p>Vista previa del tema:</p>
                <div className="preview-bar">
                  <div className="preview-primary" style={{ backgroundColor: bizForm.primaryColor }}>Botón Primario</div>
                  <div className="preview-secondary" style={{ backgroundColor: bizForm.secondaryColor, color: '#ffffff' }}>Botón Secundario</div>
                  <div className="preview-outline" style={{ border: `2px solid ${bizForm.primaryColor}`, color: bizForm.primaryColor }}>Delineado</div>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Cuenta de Acceso */}
          <div className="profile-card">
            <div className="card-header">
              <FiSettings className="card-icon" />
              <h3>Acceso de Administrador</h3>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label>Email de ingreso (No editable)</label>
                <input type="email" value={user.email} disabled />
              </div>
              <div className="form-group">
                <label>Nombre de Administrador</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={handleNameChange}
                  placeholder="Tu nombre"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="profile-actions-footer">
          <button className="premium-save-btn" type="submit" disabled={saving}>
            {saving ? (
              <span className="loading-spinner-small"></span>
            ) : (
              <FiCheck />
            )}
            {saving ? 'Guardando...' : 'Guardar Configuración de Negocio'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Profile
