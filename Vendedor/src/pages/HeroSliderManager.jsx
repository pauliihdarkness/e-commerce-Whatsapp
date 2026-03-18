import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getHeroSlides, addHeroSlide, updateHeroSlide, deleteHeroSlide } from '../services/firestoreService'
import { uploadImageToCloudinary } from '../services/cloudinaryService'
import { FiPlus, FiTrash2, FiArrowUp, FiArrowDown } from 'react-icons/fi'
import './HeroSliderManager.css'

const HeroSliderManager = () => {
  const { business } = useAuth()
  const businessId = business?.id || null
  const businessName = business?.name || ''

  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [file, setFile] = useState(null)
  const [form, setForm] = useState({ title: '', subtitle: '', ctaText: '', ctaHref: '', external: false })

  useEffect(() => {
    if (businessId) loadSlides()
  }, [businessId])

  const loadSlides = async () => {
    setLoading(true)
    try {
      const data = await getHeroSlides(businessId)
      setSlides(data)
    } catch (err) {
      console.error('Error loading hero slides', err)
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = e => {
    setFile(e.target.files[0])
  }

  const handleUpload = async () => {
    if (!file) return alert('Selecciona una imagen primero')
    setUploading(true)
    try {
      const url = await uploadImageToCloudinary(file, businessId, 'slider', '', businessName, 'heroslider')
      const order = slides.length
      const slide = { imageUrl: url, order, ...form }
      await addHeroSlide(businessId, slide)
      setForm({ title: '', subtitle: '', ctaText: '', ctaHref: '', external: false })
      setFile(null)
      loadSlides()
    } catch (err) {
      alert('Error subiendo imagen:' + err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Eliminar esta slide?')) return
    await deleteHeroSlide(businessId, id)
    loadSlides()
  }

  const moveSlide = async (index, direction) => {
    const newSlides = [...slides]
    const target = index + direction
    if (target < 0 || target >= newSlides.length) return
    const temp = newSlides[index]
    newSlides[index] = newSlides[target]
    newSlides[target] = temp
    // update orders locally
    for (let i = 0; i < newSlides.length; i++) {
      await updateHeroSlide(businessId, newSlides[i].id, { order: i })
    }
    loadSlides()
  }

  return (
    <div className="hero-manager">
      <h2>Hero Slider</h2>
      <div className="upload-section">
        <input type="file" accept="image/*" onChange={handleFileChange} />
        <input
          type="text"
          placeholder="Título"
          value={form.title}
          onChange={e => setForm({...form, title: e.target.value})}
        />
        <input
          type="text"
          placeholder="Subtítulo"
          value={form.subtitle}
          onChange={e => setForm({...form, subtitle: e.target.value})}
        />
        <input
          type="text"
          placeholder="Texto botón (CTA)"
          value={form.ctaText}
          onChange={e => setForm({...form, ctaText: e.target.value})}
        />
        <input
          type="text"
          placeholder="Enlace CTA"
          value={form.ctaHref}
          onChange={e => setForm({...form, ctaHref: e.target.value})}
        />
        <label>
          <input
            type="checkbox"
            checked={form.external}
            onChange={e => setForm({...form, external: e.target.checked})}
          />
          Enlace externo
        </label>
        <button className="btn-primary" onClick={handleUpload} disabled={uploading}>
          {uploading ? 'Subiendo...' : 'Agregar slide'}
        </button>
      </div>

      <div className="slides-list">
        {loading ? (
          <p>Cargando slides...</p>
        ) : slides.length === 0 ? (
          <p>No hay slides aún.</p>
        ) : (
          slides.map((s, idx) => (
            <div key={s.id} className="slide-item">
              <img src={s.imageUrl} alt={s.title || 'Slide'} />
              <div className="slide-info">
                <p>{s.title}</p>
                <p>{s.subtitle}</p>
                <button onClick={() => moveSlide(idx, -1)}><FiArrowUp/></button>
                <button onClick={() => moveSlide(idx, 1)}><FiArrowDown/></button>
                <button onClick={() => handleDelete(s.id)}><FiTrash2/></button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default HeroSliderManager
