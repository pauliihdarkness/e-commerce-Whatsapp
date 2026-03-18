import { collection, doc, setDoc } from 'firebase/firestore'
import { db } from '../config/firebase'

/**
 * Sincroniza los productos desde el JSON local a Firestore
 * @param {Array} productsData - Array de productos del JSON
 * @returns {Promise} Promesa que se resuelve cuando termina la sincronización
 */
export const syncProductsToFirestore = async (productsData) => {
  try {
    console.log('Iniciando sincronización de productos...')
    
    let productsArray = productsData
    
    // Si viene en formato { data: { products: [...] } }
    if (productsData.data?.products) {
      productsArray = productsData.data.products
    }

    if (!Array.isArray(productsArray)) {
      throw new Error('Los datos de productos no son un array válido')
    }

    const productsRef = collection(db, 'products')
    let syncedCount = 0

    for (const product of productsArray) {
      try {
        // Usar el slug como ID del documento, o generar uno si no existe
        const docId = product.slug || `product-${Date.now()}-${Math.random()}`

        // Preparar datos del producto
        const productData = {
          ...product,
          createdAt: new Date(),
          updatedAt: new Date(),
          // Asegurar que el precio sea número
          price: parseFloat(product.price) || 0,
          // Asegurar que images sea array
          images: Array.isArray(product.images) ? product.images : [],
          // Asegurar que availableSizes sea array
          availableSizes: Array.isArray(product.availableSizes) 
            ? product.availableSizes 
            : ['Confección a medida'],
          // Asegurar que colors sea array si existe (compatibilidad con import antiguo)
          colors: Array.isArray(product.colors)
            ? product.colors
            : product.color ? [product.color] : []
        }

        // Guardar en Firestore
        await setDoc(doc(db, 'products', docId), productData)
        syncedCount++
        console.log(`✓ Producto sincronizado: ${product.name}`)
      } catch (error) {
        console.error(`✗ Error al sincronizar ${product.name}:`, error)
      }
    }

    console.log(`✓ Sincronización completada: ${syncedCount}/${productsArray.length} productos`)
    return syncedCount
  } catch (error) {
    console.error('Error en sincronización de productos:', error)
    throw error
  }
}

/**
 * Carga productos locales desde un archivo JSON
 * @returns {Promise} Datos de productos
 */
export const loadProductsFromJSON = async () => {
  try {
    const response = await fetch('/products.json')
    if (!response.ok) {
      throw new Error('No se pudo cargar el archivo products.json')
    }
    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error al cargar JSON:', error)
    throw error
  }
}

/**
 * Sincronización automática en la carga inicial
 */
export const initializeProducts = async () => {
  try {
    const productsData = await loadProductsFromJSON()
    await syncProductsToFirestore(productsData)
    console.log('✓ Productos inicializados en Firestore')
  } catch (error) {
    console.error('Error al inicializar productos:', error)
    // No lanzar error para no bloquear la app
  }
}
