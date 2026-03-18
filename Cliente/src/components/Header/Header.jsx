import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './Header.css'

export default function Header({ searchQuery, setSearchQuery, categoriesData = [], setActiveCategory, businessInfo }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [mobileSubmenuOpen, setMobileSubmenuOpen] = useState(false)
    const [forceHideDropdown, setForceHideDropdown] = useState(false)
    const [desktopDropdownOpen, setDesktopDropdownOpen] = useState(false)
    const headerRef = useRef(null)
    const dropdownContainerRef = useRef(null)

    // Encabezado público
    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen)
        if (mobileMenuOpen) setMobileSubmenuOpen(false) // Reset submenu when closing
    }

    const closeMobileMenu = () => {
        setMobileMenuOpen(false)
        setMobileSubmenuOpen(false)
    }

    const handleCategoryClick = (categoryName) => {
        setActiveCategory(categoryName)
        closeMobileMenu()
        setForceHideDropdown(true)
        setDesktopDropdownOpen(false)
    }

    const handleDesktopToggle = () => {
        setForceHideDropdown(false)
        setDesktopDropdownOpen(!desktopDropdownOpen)
    }

    // Close desktop dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownContainerRef.current && !dropdownContainerRef.current.contains(event.target)) {
                setDesktopDropdownOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <header className="main-header" ref={headerRef}>
            <div className="header-container">
                <Link to="/" className="header-brand" onClick={closeMobileMenu}>
                    {businessInfo?.logo ? (
                        <img src={businessInfo.logo} alt={`${businessInfo.name} Logo`} className="header-logo" />
                    ) : (
                        <img src="/Logo.png" alt="Default Logo" className="header-logo" />
                    )}
                    <div className="header-brand-text">
                        <span className="header-title">{businessInfo?.name || 'CATÁLOGO'}</span>
                        {businessInfo?.description && (
                            <span className="header-byline">{businessInfo.description}</span>
                        )}
                    </div>
                </Link>

                {/* Botón hamburguesa */}
                <button
                    className={`hamburger-btn ${mobileMenuOpen ? 'active' : ''}`}
                    onClick={toggleMobileMenu}
                    aria-label="Menú"
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                {/* Navegación normal */}
                <nav className="header-nav">
                    <Link to="/" className="nav-link">INICIO</Link>

                    <div
                        className="nav-item-dropdown"
                        onMouseEnter={() => setForceHideDropdown(false)}
                        ref={dropdownContainerRef}
                    >
                        <span
                            className="nav-link dropdown-trigger-desktop"
                            onClick={handleDesktopToggle}
                        >
                            PRODUCTOS
                        </span>
                        <div className={`nav-dropdown-desktop ${forceHideDropdown ? 'force-hide' : ''} ${desktopDropdownOpen ? 'show' : ''}`}>
                            <Link to="/productos" className="dropdown-link-desktop" onClick={() => handleCategoryClick('Ver todos los productos')}>
                                Todos los productos
                            </Link>
                            {categoriesData.map(cat => (
                                <div key={cat.slug || cat.id} className="dropdown-category-group">
                                    <Link
                                        to={`/productos/${cat.slug || cat.name.toLowerCase().replace(/ /g, '-')}`}
                                        className="dropdown-link-desktop"
                                        onClick={() => handleCategoryClick(cat.name)}
                                    >
                                        {cat.name}
                                    </Link>
                                    {cat.subCategories && cat.subCategories.map(sub => (
                                        <Link
                                            key={sub}
                                            to={`/productos/${cat.slug || cat.name.toLowerCase().replace(/ /g, '-')}/sub/${sub.toLowerCase()}`}
                                            className="dropdown-link-desktop dropdown-sublink"
                                            onClick={() => {
                                                handleCategoryClick(cat.name)
                                            }}
                                        >
                                            {sub}
                                        </Link>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    <Link to="/blog" className="nav-link">BLOG</Link>
                </nav>

                {/* Menú mobile */}
                <nav className={`header-nav-mobile ${mobileMenuOpen ? 'open' : ''}`}>
                    <Link to="/" className="nav-link-mobile" onClick={closeMobileMenu}>INICIO</Link>

                    <div className="nav-item-with-submenu">
                        <div className="nav-link-mobile-wrapper" onClick={() => setMobileSubmenuOpen(!mobileSubmenuOpen)}>
                            <span className="nav-link-mobile">
                                PRODUCTOS
                            </span>
                            <button
                                className={`submenu-toggle ${mobileSubmenuOpen ? 'active' : ''}`}
                            >
                                <span className="arrow-icon">▼</span>
                            </button>
                        </div>

                        {mobileSubmenuOpen && (
                            <div className="nav-submenu-mobile">
                                <Link
                                    to="/productos"
                                    className="submenu-link-mobile"
                                    onClick={() => handleCategoryClick('Ver todos los productos')}
                                >
                                    Todos los productos
                                </Link>
                                {categoriesData.map(cat => (
                                    <div key={cat.slug || cat.id} className="mobile-category-group">
                                        <Link
                                            to={`/productos/${cat.slug || cat.name.toLowerCase().replace(/ /g, '-')}`}
                                            className="submenu-link-mobile"
                                            onClick={() => handleCategoryClick(cat.name)}
                                        >
                                            {cat.name}
                                        </Link>
                                        {cat.subCategories && cat.subCategories.map(sub => (
                                            <Link
                                                key={sub}
                                                to={`/productos/${cat.slug || cat.name.toLowerCase().replace(/ /g, '-')}/sub/${sub.toLowerCase()}`}
                                                className="submenu-link-mobile submenu-sublink-mobile"
                                                onClick={() => {
                                                    handleCategoryClick(cat.name)
                                                }}
                                            >
                                                {sub}
                                            </Link>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <Link to="/blog" className="nav-link-mobile" onClick={closeMobileMenu}>BLOG</Link>
                </nav>
            </div>
        </header>
    )
}
