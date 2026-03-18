import {
    collection,
    query,
    where,
    getDocs,
    doc,
    getDoc,
    orderBy
} from 'firebase/firestore'
import { db } from '../config/firebase'

const BUSINESSES_COLLECTION = 'businesses'
const PRODUCTS_SUBCOL = 'products'
const CATEGORIES_SUBCOL = 'categories'

/**
 * Obtiene los datos de un negocio por su slug.
 */
export const getBusinessBySlug = async (slug) => {
    try {
        const lowerSlug = String(slug).toLowerCase()
        const q = query(
            collection(db, BUSINESSES_COLLECTION),
            where('slug', '==', lowerSlug)
        )
        const snap = await getDocs(q)
        if (snap.empty) return null
        const docSnap = snap.docs[0]
        return { id: docSnap.id, ...docSnap.data() }
    } catch (err) {
        console.error('Error al obtener negocio por slug:', err)
        throw err
    }
}

/**
 * Obtiene los productos de un negocio por su businessId.
 */
export const getProducts = async (businessId) => {
    try {
        const productsRef = collection(db, BUSINESSES_COLLECTION, businessId, PRODUCTS_SUBCOL)
        const snapshot = await getDocs(productsRef)
        const products = []

        snapshot.forEach(doc => {
            const data = doc.data()
            products.push({
                id: doc.id,
                ...data,
                // Aseguramos que los campos necesarios existan para la compatibilidad con el resto de la app
                price: Number(data.price || 0),
                images: data.images || [],
                description: data.description || '',
                category: data.category || 'Sin categoría',
                subCategory: data.subCategory || '',
                slug: data.slug || doc.id
            })
        })

        return products
    } catch (error) {
        console.error('[getProducts] Error:', error)
        throw error
    }
}

/**
 * Obtiene las categorías de un negocio por su businessId.
 */
export const getCategories = async (businessId) => {
    try {
        const categoriesRef = collection(db, BUSINESSES_COLLECTION, businessId, CATEGORIES_SUBCOL)
        const snapshot = await getDocs(categoriesRef)
        const categories = []

        snapshot.forEach(doc => {
            const data = doc.data()
            categories.push({
                id: doc.id,
                ...data,
                slug: data.slug || data.name.toLowerCase().replace(/ /g, '-')
            })
        })

        // Ordenar por el campo 'order' si existe
        categories.sort((a, b) => (a.order || 0) - (b.order || 0))

        return categories
    } catch (error) {
        console.error('[getCategories] Error:', error)
        throw error
    }
}

// =======================================================================
// Hero slider retrieval (Cliente)
// =======================================================================

const HOMEPAGE_DOC = 'main'

export const getHeroSlides = async (businessId) => {
    try {
        // la subcolección está en businesses/{businessId}/homepage/main/heroSlider
        const homepageRef = doc(db, BUSINESSES_COLLECTION, businessId, 'homepage', HOMEPAGE_DOC)
        const slidesRef = collection(homepageRef, 'heroSlider')
        const q = query(slidesRef, orderBy('order', 'asc'))
        const snap = await getDocs(q)
        const slides = []
        snap.forEach(docSnap => {
            slides.push({ id: docSnap.id, ...docSnap.data() })
        })
        return slides
    } catch (error) {
        console.error('[getHeroSlides] Error:', error)
        throw error
    }
}
