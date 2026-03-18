import React, { useEffect, useState, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AppRouter from './Router/Router'
import Header from './components/Header/Header'
import Footer from './components/Footer/Footer'
import LoadingScreen from './components/LoadingScreen/LoadingScreen'
import SuspendedScreen from './components/SuspendedScreen/SuspendedScreen'
import { getBusinessBySlug, getProducts, getCategories } from './services/firestoreService'
import './App.css'

export default function App() {
  const [businessData, setBusinessData] = useState(null)
  const [productsData, setProductsData] = useState(null)
  const [activeCategory, setActiveCategory] = useState('Ver todos los productos')
  const [searchQuery, setSearchQuery] = useState('')
  const [minimumLoadingTimeReached, setMinimumLoadingTimeReached] = useState(false)
  const [error, setError] = useState(null)
  const [isSuspended, setIsSuspended] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  // Solo detectar tenant por subdominio (ej: pauladark.localhost:5174)
  const { tenantSlug, usingSubdomain } = useMemo(() => {
    const host = window.location.hostname // e.g. pauladark.localhost
    const hostParts = host.split('.')
    const first = hostParts[0]
    const hasSub = first && first !== 'www' && first !== 'localhost'
    const sub = hasSub ? first : null
    return { tenantSlug: sub, usingSubdomain: hasSub }
  }, [])

  useEffect(() => {
    if (!tenantSlug) {
      // no hay slug en la ruta ni subdominio válido; mostrar pantalla de bienvenida
      setMinimumLoadingTimeReached(true)
      return
    }

    const loadData = async () => {
      try {
        const business = await getBusinessBySlug(tenantSlug)
        if (!business) {
          setError('Negocio no encontrado')
          setMinimumLoadingTimeReached(true)
          return
        }

        // Verificar si el negocio está activo (si el campo no existe, asumimos true)
        if (business.active === false) {
          setIsSuspended(true)
          // añadir meta datos sobre el tenant
          setBusinessData({ ...business, usingSubdomain, pathPrefix })
          setMinimumLoadingTimeReached(true)
          return
        }

        // adjuntar campos útiles para crear rutas
        setBusinessData({ ...business, usingSubdomain })

        const [products, categories] = await Promise.all([
          getProducts(business.id),
          getCategories(business.id)
        ])

        setProductsData({
          products,
          categories
        })
      } catch (err) {
        console.error('Error loading app data:', err)
        setError('Error al cargar los datos')
      } finally {
        // El delay de 2 segundos se maneja en otro useEffect
      }
    }

    loadData()
  }, [tenantSlug])

  // Delay mínimo de 2 segundos para la pantalla de carga
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinimumLoadingTimeReached(true)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  const models = useMemo(() => {
    if (!productsData) return []

    return productsData.products.map(product => {
      const categoryObj = productsData.categories.find(c => c.name === product.category)
      return {
        section: product.category,
        categorySlug: categoryObj?.slug || product.category.toLowerCase().replace(/ /g, '-'),
        subCategory: product.subCategory,
        modelName: product.name,
        images: product.images,
        basePath: `${product.category.replace(/ /g, '%20')}/${product.name.replace(/ /g, '%20')}`,
        price: product.price,
        priceFormatted: `$${product.price.toLocaleString('es-AR')}`,
        id: product.id,
        slug: product.slug,
        description: product.description,
        material: product.material,
        availableSizes: product.availableSizes
      }
    })
  }, [productsData])

  // Filtrar categorías y subcategorías que tengan al menos un producto
  const categoriesForNav = useMemo(() => {
    if (!productsData) return []
    const prodList = productsData.products

    return productsData.categories
      .map(cat => {
        const subs = (cat.subCategories || []).filter(sub =>
          prodList.some(p => p.category === cat.name && p.subCategory === sub)
        )
        return { ...cat, subCategories: subs }
      })
      .filter(cat =>
        prodList.some(p => p.category === cat.name) ||
        (cat.subCategories && cat.subCategories.length > 0)
      )
  }, [productsData])

  // Aplicar colores del tema dinámicamente
  useEffect(() => {
    if (businessData?.theme?.primaryColor) {
      document.documentElement.style.setProperty('--primary-color', businessData.theme.primaryColor)
    }
  }, [businessData])

  if (error) {
    return (
      <div className="error-container">
        <h1>{error}</h1>
        <p>Por favor, verifica la URL e intenta nuevamente.</p>
      </div>
    )
  }

  if (!minimumLoadingTimeReached || (tenantSlug && !productsData && !isSuspended)) {
    return <LoadingScreen />
  }

  if (isSuspended) {
    return <SuspendedScreen businessName={businessData?.name} />
  }

  if (!tenantSlug) {
    return (
      <div className="no-slug-container">
        <h1>Bienvenido al Catálogo Digital</h1>
        <p>Por favor, ingresa a través de la URL de una tienda específica.</p>
      </div>
    )
  }

  return (
    <div className="app-container">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        categoriesData={categoriesForNav}
        setActiveCategory={setActiveCategory}
        businessInfo={businessData}
        models={models}
      />

      <AppRouter
        models={models}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        categoriesData={categoriesForNav}
        businessInfo={businessData}
      />

      <Footer businessInfo={businessData} />
    </div>
  )
}
