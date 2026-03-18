import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Home from '../pages/Home/Home'
import Catalog from '../pages/Catalog/Catalog'
import ProductDetail from '../pages/ProductDetail/ProductDetail'
import Blog from '../pages/Blog/Blog'
import NotFound from '../pages/NotFound/NotFound'

export default function AppRouter({
    models,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    categoriesData,
    businessInfo
}) {
    return (
        <Routes>
            {/* rutas soportadas solo con subdominios (https://pauladark.localhost:5174/*) */}
            <Route path="/" element={<Home models={models} businessInfo={businessInfo} />} />

            <Route path="/productos" element={
                <Catalog
                    models={models}
                    activeCategory={activeCategory}
                    setActiveCategory={setActiveCategory}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    categoriesData={categoriesData}
                    businessInfo={businessInfo}
                />
            } />

            <Route path="/productos/:category" element={
                <Catalog
                    models={models}
                    activeCategory={activeCategory}
                    setActiveCategory={setActiveCategory}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    categoriesData={categoriesData}
                    businessInfo={businessInfo}
                />
            } />

            <Route path="/productos/:category/sub/:subcategory" element={
                <Catalog
                    models={models}
                    activeCategory={activeCategory}
                    setActiveCategory={setActiveCategory}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    categoriesData={categoriesData}
                    businessInfo={businessInfo}
                />
            } />

            <Route path="/productos/:categoria/:modelSlug" element={<ProductDetail models={models} businessInfo={businessInfo} />} />

            <Route path="/blog" element={<Blog />} />

            {/* rutas inválidas */}
            <Route path="*" element={<NotFound />} />
        </Routes>
    )
}
