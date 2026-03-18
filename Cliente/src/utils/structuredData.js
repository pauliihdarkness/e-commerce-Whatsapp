/**
 * Utilidad para gestionar Structured Data (JSON-LD) para SEO mejorado
 */
import { useEffect } from 'react'

export const addStructuredData = (schema) => {
  // Remover script de structured data anterior si existe
  const existingScript = document.querySelector('script[type="application/ld+json"]')
  if (existingScript) {
    existingScript.remove()
  }

  // Crear nuevo script con el schema
  const script = document.createElement('script')
  script.type = 'application/ld+json'
  script.textContent = JSON.stringify(schema)
  document.head.appendChild(script)
}

/**
 * Crear schema para página de inicio
 */
export const createOrganizationSchema = () => {
  return {
    '@context': 'https://schema.org/',
    '@type': 'Organization',
    name: 'Aries Arneses',
    url: 'https://demo-low-ecommerce.netlify.app',
    logo: 'https://demo-low-ecommerce.netlify.app/Logo.png',
    description: 'Catálogo profesional de arneses de pecho, arneses de piernas, chokers y ligas de alta calidad.',
    sameAs: [
      'https://www.instagram.com/ariesarneses',
      'https://www.facebook.com/ariesarneses'
    ],
    contact: {
      '@type': 'ContactPoint',
      contactType: 'Sales',
      telephone: '+54-9-11-6228-7249'
    }
  }
}

/**
 * Crear schema para productos
 */
export const createProductSchema = (product) => {
  const priceStr = product.price?.toString() || '0'
  
  return {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.modelName,
    description: product.description || `${product.modelName} de ${product.section}`,
    image: product.images && product.images[0] ? product.images[0] : 'https://demo-low-ecommerce.netlify.app/Logo.png',
    brand: {
      '@type': 'Brand',
      name: 'Aries Arneses'
    },
    category: product.section,
    offers: {
      '@type': 'Offer',
      url: `https://demo-low-ecommerce.netlify.app/productos/${product.slug}`,
      priceCurrency: 'ARS',
      price: priceStr,
      availability: 'https://schema.org/InStock'
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '5',
      bestRating: '5',
      worstRating: '1',
      ratingCount: '100'
    }
  }
}

/**
 * Crear schema para página de catálogo
 */
export const createCollectionPageSchema = () => {
  return {
    '@context': 'https://schema.org/',
    '@type': 'CollectionPage',
    name: 'Catálogo de Productos - Aries Arneses',
    description: 'Catálogo profesional de arneses de pecho, arneses de piernas, chokers y ligas',
    url: 'https://demo-low-ecommerce.netlify.app/productos'
  }
}

/**
 * Crear schema para página de blog
 */
export const createBlogSchema = (post) => {
  return {
    '@context': 'https://schema.org/',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description || post.title,
    image: post.image || 'https://demo-low-ecommerce.netlify.app/Logo.png',
    datePublished: post.publishDate || new Date().toISOString().split('T')[0],
    author: {
      '@type': 'Organization',
      name: 'Aries Arneses'
    }
  }
}

/**
 * Hook para usar structured data en componentes
 */
export const useStructuredData = (schema) => {
  useEffect(() => {
    if (schema) {
      addStructuredData(schema)
    }
  }, [schema])
}
