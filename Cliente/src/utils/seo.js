/**
 * Utilidad para gestionar meta tags de SEO
 */
import { useEffect } from 'react'

export const updateSEO = (config = {}) => {
  const {
    title = 'Aries Arneses - Catálogo Profesional',
    description = 'Catálogo profesional de arneses de pecho, arneses de piernas, chokers y ligas de alta calidad.',
    image = 'https://demo-low-ecommerce.netlify.app/Logo.png',
    url = 'https://demo-low-ecommerce.netlify.app/',
    type = 'website'
  } = config

  // Actualizar title
  document.title = title

  // Actualizar meta description
  let metaDescription = document.querySelector('meta[name="description"]')
  if (!metaDescription) {
    metaDescription = document.createElement('meta')
    metaDescription.name = 'description'
    document.head.appendChild(metaDescription)
  }
  metaDescription.content = description

  // Actualizar Open Graph tags
  updateMetaTag('og:title', title, 'property')
  updateMetaTag('og:description', description, 'property')
  updateMetaTag('og:image', image, 'property')
  updateMetaTag('og:url', url, 'property')
  updateMetaTag('og:type', type, 'property')

  // Actualizar Twitter Card tags
  updateMetaTag('twitter:title', title, 'property')
  updateMetaTag('twitter:description', description, 'property')
  updateMetaTag('twitter:image', image, 'property')

  // Actualizar canonical
  let canonical = document.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.appendChild(canonical)
  }
  canonical.href = url
}

const updateMetaTag = (nameOrProperty, content, attribute = 'name') => {
  const selector = `meta[${attribute}="${nameOrProperty}"]`
  let meta = document.querySelector(selector)

  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute(attribute, nameOrProperty)
    document.head.appendChild(meta)
  }

  meta.content = content
}

/**
 * Hook para usar en componentes de React
 */
export const useSEO = (config) => {
  useEffect(() => {
    updateSEO(config)
  }, [config])
}
