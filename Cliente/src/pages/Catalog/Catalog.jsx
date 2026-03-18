import React, { useEffect, useState, useMemo, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import ProductCard from '../../components/ProductCard/ProductCard'
import { updateSEO } from '../../utils/seo'
import { addStructuredData, createCollectionPageSchema } from '../../utils/structuredData'

export default function Catalog({ models, activeCategory, setActiveCategory, searchQuery, setSearchQuery, categoriesData, businessInfo }) {
    const [sortOrder, setSortOrder] = useState('default')
    const [activeSubCategory, setActiveSubCategory] = useState(null)
    const [sortDropdownOpen, setSortDropdownOpen] = useState(false)
    const sortContainerRef = useRef(null)
    const { category: categorySlugParam, subcategory: subcategorySlugParam } = useParams()
    const navigate = useNavigate()
    const location = useLocation()

    const pathPrefix = ''
    // NOTE: pathPrefix is now always empty (subdomain-based URLs only)

    const sortOptions = [
        { value: 'default', label: 'Más destacados' },
        { value: 'price-asc', label: 'Menor a Mayor Precio' },
        { value: 'price-desc', label: 'Mayor a Menor Precio' }
    ]

    const currentSortLabel = sortOptions.find(opt => opt.value === sortOrder)?.label || 'Más destacados'

    // Sync active category from URL param on mount / URL change
    useEffect(() => {
        if (categorySlugParam) {
            const matched = categoriesData.find(c => c.slug === categorySlugParam)
            if (matched) {
                setActiveCategory(matched.name)
            } else {
                setActiveCategory('Ver todos los productos')
            }
        } else {
            setActiveCategory('Ver todos los productos')
        }
    }, [categorySlugParam, categoriesData])

    // Sync active subcategory from URL param on mount / URL change
    useEffect(() => {
        if (subcategorySlugParam && categorySlugParam) {
            const cat = categoriesData.find(c => c.slug === categorySlugParam)
            if (cat && cat.subCategories) {
                const matched = cat.subCategories.find(
                    s => s.toLowerCase() === subcategorySlugParam.toLowerCase()
                )
                setActiveSubCategory(matched || null)
            }
        } else {
            setActiveSubCategory(null)
        }
    }, [subcategorySlugParam, categorySlugParam, categoriesData])

    // Sync URL when activeCategory changes
    useEffect(() => {
        if (!businessInfo) return

        if (activeCategory === 'Ver todos los productos') {
            navigate(`/productos`, { replace: true })
        } else {
            const cat = categoriesData.find(c => c.name === activeCategory)
            if (cat) navigate(`/productos/${cat.slug}`, { replace: true })
        }
    }, [activeCategory, pathPrefix, businessInfo])

    // Sync URL when activeSubCategory changes
    useEffect(() => {
        if (!businessInfo) return

        const cat = categoriesData.find(c => c.name === activeCategory)
        if (!cat) return
        if (activeSubCategory) {
            navigate(`/productos/${cat.slug}/sub/${activeSubCategory.toLowerCase()}`, { replace: true })
        } else if (activeCategory !== 'Ver todos los productos') {
            navigate(`/productos/${cat.slug}`, { replace: true })
        }
    }, [activeSubCategory, pathPrefix, activeCategory, businessInfo])

    // Reset subcategory when switching main category
    useEffect(() => {
        setActiveSubCategory(null)
    }, [activeCategory])

    // Actualizar SEO según la categoría y subcategoría
    useEffect(() => {
        const businessName = businessInfo?.name || 'Catálogo Digital'
        const categoryName = activeCategory === 'Ver todos los productos' ? 'Todos los Productos' : activeCategory
        const title = activeSubCategory
            ? `${activeSubCategory} - ${categoryName} | ${businessName}`
            : `${categoryName} | ${businessName} | Catálogo de Productos`

        const description = activeSubCategory
            ? `Explora nuestro catálogo de ${activeSubCategory.toLowerCase()} en la colección ${categoryName.toLowerCase()}. Diseño innovador y artesanal, confección personalizada.`
            : `Catálogo completo de ${categoryName.toLowerCase()}. Arneses profesionales de alta calidad. Confección personalizada a medida.`

        updateSEO({
            title,
            description,
            image: businessInfo?.logo || 'https://demo-low-ecommerce.netlify.app/Logo.png',
            url: window.location.href,
            type: 'collection'
        })

        // Agregar schema structured data
        addStructuredData(createCollectionPageSchema())
    }, [activeCategory, activeSubCategory, businessInfo])

    // Close sort dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (sortContainerRef.current && !sortContainerRef.current.contains(event.target)) {
                setSortDropdownOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const filteredModels = useMemo(() => {
        // 1. Primero filtramos
        const filtered = models.filter(m => {
            // Filtro de Categoría Principal
            const matchesCategory = activeCategory === 'Ver todos los productos' || m.section === activeCategory

            // Filtro de Subcategoría
            const matchesSubCategory = !activeSubCategory ||
                (m.subCategory && m.subCategory.toLowerCase() === activeSubCategory.toLowerCase())

            // Filtro de Búsqueda
            const searchLower = searchQuery.toLowerCase()
            const matchesSearch = !searchQuery ||
                m.modelName.toLowerCase().includes(searchLower) ||
                m.section.toLowerCase().includes(searchLower) ||
                (m.subCategory && m.subCategory.toLowerCase().includes(searchLower))

            return matchesCategory && matchesSubCategory && matchesSearch
        })

        // 2. Luego ordenamos el resultado filtrado
        const sorted = [...filtered]
        if (sortOrder === 'price-asc') {
            sorted.sort((a, b) => a.price - b.price)
        } else if (sortOrder === 'price-desc') {
            sorted.sort((a, b) => b.price - a.price)
        }

        return sorted
    }, [models, activeCategory, activeSubCategory, searchQuery, sortOrder])

    return (
        <div className="layout">
            <div className="main-content" style={{ marginTop: '0' }}>
                <aside className="sidebar">
                    <div className="sidebar-content">
                        <h3 className="sidebar-title">Productos</h3>
                        <nav className="category-list">
                            <button
                                className={`category-button ${activeCategory === 'Ver todos los productos' ? 'active' : ''}`}
                                onClick={() => setActiveCategory('Ver todos los productos')}
                            >
                                Ver todos los productos
                            </button>

                            {categoriesData.map(cat => (
                                <div key={cat.name} className="category-group">
                                    <button
                                        className={`category-button ${activeCategory === cat.name ? 'active' : ''}`}
                                        onClick={() => setActiveCategory(cat.name)}
                                    >
                                        {cat.name}
                                        {activeCategory !== cat.name && <span style={{ fontSize: '0.7rem', opacity: 0.4 }}>→</span>}
                                    </button>

                                    {activeCategory === cat.name && cat.subCategories && (
                                        <div className="subcategory-list">
                                            <button
                                                className={`subcategory-button ${activeSubCategory === null ? 'active' : ''}`}
                                                onClick={() => setActiveSubCategory(null)}
                                            >
                                                Todos
                                            </button>
                                            {cat.subCategories.map(sub => (
                                                <button
                                                    key={sub}
                                                    className={`subcategory-button ${activeSubCategory === sub ? 'active' : ''}`}
                                                    onClick={() => setActiveSubCategory(sub)}
                                                >
                                                    {sub}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </nav>
                    </div>
                </aside>

                <main className="product-grid">
                    <div className="grid-controls">
                        <div className="sort-container" ref={sortContainerRef}>
                            <span className="sort-label">ORDENAR POR</span>
                            <div className={`custom-dropdown ${sortDropdownOpen ? 'open' : ''}`}>
                                <button
                                    className="dropdown-trigger"
                                    onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                                >
                                    {currentSortLabel}
                                    <span className={`arrow-icon ${sortDropdownOpen ? 'up' : 'down'}`}>▼</span>
                                </button>

                                {sortDropdownOpen && (
                                    <div className="dropdown-menu">
                                        {sortOptions.map(opt => (
                                            <button
                                                key={opt.value}
                                                className={`dropdown-item ${sortOrder === opt.value ? 'active' : ''}`}
                                                onClick={() => {
                                                    setSortOrder(opt.value)
                                                    setSortDropdownOpen(false)
                                                }}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid" key={activeCategory}>
                        {filteredModels.map((m, idx) => (
                            <ProductCard
                                key={`${idx}-${m.modelName}`}
                                {...m}
                            />
                        ))}
                    </div>
                </main>
            </div>
        </div>
    )
}
