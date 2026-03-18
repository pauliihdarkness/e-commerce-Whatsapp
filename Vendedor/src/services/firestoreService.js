import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDocs,
    getDoc,
    query,
    orderBy,
    writeBatch,
    arrayUnion,
    where
} from 'firebase/firestore'
import {
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
} from 'firebase/storage'
import { db, storage } from '../config/firebase'

const PRODUCTS_COLLECTION = 'products' // legacy global collection
const PRICES_COLLECTION = 'prices'
const BUSINESSES_COLLECTION = 'businesses'
const PRODUCTS_SUBCOL = 'products'      // subcollection name
const CATEGORIES_SUBCOL = 'categories'  // subcollection name
const VARIANTS_SUBCOL = 'variants'      // material/color/size options
const VARIANT_TYPES_SUBCOL = 'variant_types' // category definitions (e.g., "Material")

// utility para crear slugs amigables
const slugify = (text) => {
    return String(text)
        .normalize('NFKD')                // separar diacríticos
        .replace(/\p{Diacritic}/gu, '')   // quitar acentos
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')        // quitar caracteres especiales
        .replace(/\s+/g, '-')             // espacios a guiones
        .replace(/-+/g, '-')              // múltiples guiones
}

// =====================
// SERVICIOS DE PRODUCTOS
// =====================

// =====================
// SERVICIOS DE HERO SLIDER
// =====================

const HOMEPAGE_DOC = 'main' // documento único bajo la colección "homepage"

/**
 * Obtener todas las slides del hero ordenadas por campo 'order'
 */
export const getHeroSlides = async (businessId) => {
    try {
        // la subcolección vive en: businesses/{businessId}/homepage/main/heroSlider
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

/**
 * Agregar una slide al hero
 */
export const addHeroSlide = async (businessId, slideData) => {
    try {
        const homepageRef = doc(db, BUSINESSES_COLLECTION, businessId, 'homepage', HOMEPAGE_DOC)
        const slidesRef = collection(homepageRef, 'heroSlider')
        const initial = { ...slideData, createdAt: new Date() }
        const docRef = await addDoc(slidesRef, initial)
        return { id: docRef.id, ...initial }
    } catch (error) {
        console.error('[addHeroSlide] Error:', error)
        throw error
    }
}

/**
 * Actualizar una slide existente
 */
export const updateHeroSlide = async (businessId, slideId, updates) => {
    try {
        const slideDoc = doc(db, BUSINESSES_COLLECTION, businessId, 'homepage', HOMEPAGE_DOC, 'heroSlider', slideId)
        await updateDoc(slideDoc, { ...updates, updatedAt: new Date() })
    } catch (error) {
        console.error('[updateHeroSlide] Error:', error)
        throw error
    }
}

/**
 * Eliminar una slide
 */
export const deleteHeroSlide = async (businessId, slideId) => {
    try {
        const slideDoc = doc(db, BUSINESSES_COLLECTION, businessId, 'homepage', HOMEPAGE_DOC, 'heroSlider', slideId)
        await deleteDoc(slideDoc)
    } catch (error) {
        console.error('[deleteHeroSlide] Error:', error)
        throw error
    }
}


export const getProducts = async (businessId = null) => {
    try {
        const productsRef = businessId
            ? collection(db, BUSINESSES_COLLECTION, businessId, PRODUCTS_SUBCOL)
            : collection(db, PRODUCTS_COLLECTION)

        console.log('[getProducts] Buscando en:', businessId ? `businesses/${businessId}/products` : 'products (global)')
        const snapshot = await getDocs(productsRef)
        const products = []

        snapshot.forEach(doc => {
            const data = doc.data()
            products.push({
                id: String(doc.id),
                ...data,
                createdAt: data.createdAt || new Date(),
                updatedAt: data.updatedAt || new Date()
            })
        })

        // Ordenar por createdAt (más recientes primero)
        products.sort((a, b) => b.createdAt - a.createdAt)

        console.log('[getProducts] Se encontraron', products.length, 'productos')
        return products
    } catch (error) {
        console.error('[getProducts] Error completo:', error)
        console.error('[getProducts] Código de error:', error.code)
        console.error('[getProducts] Mensaje:', error.message)
        throw error
    }
}

// Obtener un producto por ID (soporta subcolección por negocio)
export const getProduct = async (productId, businessId = null) => {
    try {
        const stringId = String(productId).trim()
        if (!stringId) throw new Error('ID de producto inválido')

        const ref = businessId
            ? doc(db, BUSINESSES_COLLECTION, businessId, PRODUCTS_SUBCOL, stringId)
            : doc(db, PRODUCTS_COLLECTION, stringId)

        const snap = await getDoc(ref)
        if (!snap.exists()) {
            throw new Error('Producto no encontrado')
        }

        const data = snap.data()
        return {
            id: String(snap.id),
            ...data,
            createdAt: data.createdAt || new Date(),
            updatedAt: data.updatedAt || new Date()
        }
    } catch (error) {
        console.error('[getProduct] Error:', error)
        throw error
    }
}

export const addProduct = async (productData, businessId = null) => {
    try {
        // creamos el documento primero para obtener el ID
        const partialProduct = {
            ...productData,
            createdAt: new Date(),
            updatedAt: new Date()
        }

        const targetCol = businessId
            ? collection(db, BUSINESSES_COLLECTION, businessId, PRODUCTS_SUBCOL)
            : collection(db, PRODUCTS_COLLECTION)

        const docRef = await addDoc(targetCol, partialProduct)

        // generar slug automático utilizando nombre + parte del ID
        const generatedSlug = `${slugify(productData.name)}-${String(docRef.id).substring(0, 8)}`

        // actualizar el campo slug en el documento (usar docRef para respetar ruta)
        await updateDoc(docRef, {
            slug: generatedSlug
        })

        return {
            id: String(docRef.id), // Asegurar que el ID siempre sea string
            slug: generatedSlug,
            ...partialProduct
        }
    } catch (error) {
        console.error('Error al crear producto:', error)
        throw error
    }
}

export const updateProduct = async (productId, productData, businessId = null) => {
    try {
        // Convertir ID a string y validar
        const stringId = String(productId).trim()
        if (!stringId) {
            throw new Error(`ID de producto inválido: ${productId}`)
        }

        const productRef = businessId
            ? doc(db, BUSINESSES_COLLECTION, businessId, PRODUCTS_SUBCOL, stringId)
            : doc(db, PRODUCTS_COLLECTION, stringId)

        // regenerar slug en caso de que el nombre haya cambiado
        const updatedSlug = `${slugify(productData.name)}-${String(stringId).substring(0, 8)}`.toLowerCase()

        const updatedData = {
            ...productData,
            slug: updatedSlug,
            updatedAt: new Date()
        }

        await updateDoc(productRef, updatedData)

        return {
            id: String(stringId), // Asegurar que el ID sea string
            ...updatedData
        }
    } catch (error) {
        console.error('Error al actualizar producto:', error)
        throw error
    }
}

export const deleteProduct = async (productId, businessId = null) => {
    try {
        const stringId = String(productId).trim()
        if (!stringId) {
            throw new Error(`ID de producto inválido: ${productId}`)
        }
        const refToDelete = businessId
            ? doc(db, BUSINESSES_COLLECTION, businessId, PRODUCTS_SUBCOL, stringId)
            : doc(db, PRODUCTS_COLLECTION, stringId)
        await deleteDoc(refToDelete)
    } catch (error) {
        console.error('Error al eliminar producto:', error)
        throw error
    }
}

// =====================
// SERVICIOS DE NEGOCIOS (multitienda)
// =====================

/**
 * Retorna el documento del negocio cuyo ownerId coincide.
 * Si hay varios devuelve el primero.
 */
export const getBusinessByOwner = async (ownerId) => {
    try {
        const q = query(
            collection(db, BUSINESSES_COLLECTION),
            where('ownerId', '==', ownerId)
        )
        const snap = await getDocs(q)
        if (snap.empty) return null
        const docSnap = snap.docs[0]
        return { id: docSnap.id, ...docSnap.data() }
    } catch (err) {
        console.error('Error al obtener negocio por owner:', err)
        throw err
    }
}

/**
 * Retorna el documento del negocio cuyo slug coincide.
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
 * Crea un nuevo negocio y, opcionalmente, un documento de credenciales
 * dentro de la subcolección `credentials`.
 * @param {Object} businessData campos del negocio (name, slug, ownerId, etc.)
 * @param {Object} [credentials] { email, passwordHash }
 * @returns {Object} negocio creado con id
 */
export const createBusiness = async (businessData, credentials = {}) => {
    try {
        const partial = {
            ...businessData,
            slug: businessData.slug ? businessData.slug.toLowerCase() : businessData.name.toLowerCase().replace(/\s+/g, '-'),
            createdAt: new Date()
        }
        const docRef = await addDoc(collection(db, BUSINESSES_COLLECTION), partial)

        // si se proporcionaron credenciales, guardarlas en subcolección
        if (credentials.email && credentials.passwordHash) {
            const credRef = collection(
                db,
                BUSINESSES_COLLECTION,
                docRef.id,
                'credentials'
            )
            await addDoc(credRef, {
                email: credentials.email,
                passwordHash: credentials.passwordHash,
                createdAt: new Date()
            })
        }

        return { id: String(docRef.id), ...partial }
    } catch (error) {
        console.error('Error al crear negocio:', error)
        throw error
    }
}

// =====================
// SERVICIOS DE IMÁGENES
// =====================

export const uploadProductImage = async (productId, file) => {
    try {
        // Crear una referencia única para la imagen
        const fileName = `${productId}/${Date.now()}-${file.name}`
        const imageRef = ref(storage, `products/${fileName}`)

        // Subir la imagen
        await uploadBytes(imageRef, file)

        // Obtener la URL pública de descarga
        const imageUrl = await getDownloadURL(imageRef)

        return imageUrl
    } catch (error) {
        console.error('Error al subir imagen:', error)
        throw error
    }
}

export const deleteProductImage = async (imageUrl) => {
    try {
        // Extraer el path de la URL de Firebase Storage
        const imageRef = ref(storage, imageUrl)
        await deleteObject(imageRef)
    } catch (error) {
        console.error('Error al eliminar imagen:', error)
        // No lanzar error si la imagen no existe
        if (error.code !== 'storage/object-not-found') {
            throw error
        }
    }
}

// =====================
// SERVICIOS DE PRECIOS
// =====================

export const getPrices = async () => {
    try {
        const q = query(
            collection(db, PRICES_COLLECTION),
            orderBy('category', 'asc')
        )
        const snapshot = await getDocs(q)
        const prices = {}

        snapshot.forEach(doc => {
            const data = doc.data()
            prices[data.category] = data.models
        })

        return prices
    } catch (error) {
        console.error('Error al obtener precios:', error)
        throw error
    }
}

export const updatePrices = async (category, models) => {
    try {
        const priceRef = doc(db, PRICES_COLLECTION, category)

        await updateDoc(priceRef, {
            category,
            models,
            updatedAt: new Date()
        }).catch(async (error) => {
            // Si el documento no existe, lo creamos
            if (error.code === 'not-found') {
                await addDoc(collection(db, PRICES_COLLECTION), {
                    category,
                    models,
                    createdAt: new Date(),
                    updatedAt: new Date()
                })
            } else {
                throw error
            }
        })
    } catch (error) {
        console.error('Error al actualizar precios:', error)
        throw error
    }
}

export const updateSinglePrice = async (category, modelName, newPrice) => {
    try {
        const priceRef = doc(db, PRICES_COLLECTION, category)

        const snapshot = await getDocs(
            query(collection(db, PRICES_COLLECTION))
        )

        let found = false
        for (const docSnap of snapshot.docs) {
            const data = docSnap.data()
            if (data.category === category) {
                const updatedModels = {
                    ...data.models,
                    [modelName]: newPrice
                }

                await updateDoc(docSnap.ref, {
                    models: updatedModels,
                    updatedAt: new Date()
                })
                found = true
                break
            }
        }

        if (!found) {
            throw new Error(`Categoría ${category} no encontrada`)
        }
    } catch (error) {
        console.error('Error al actualizar precio individual:', error)
        throw error
    }
}

// =====================
// SERVICIOS DE LOTES (BATCH)
// =====================

export const updatePricesFromJSON = async (pricesData) => {
    try {
        const batch = writeBatch(db)

        Object.entries(pricesData).forEach(([category, models]) => {
            const docRef = doc(db, PRICES_COLLECTION, category)
            batch.set(docRef, {
                category,
                models,
                updatedAt: new Date()
            }, { merge: true })
        })

        await batch.commit()
    } catch (error) {
        console.error('Error al actualizar precios desde JSON:', error)
        throw error
    }
}

// =====================
// SERVICIOS DE CATEGORIAS
// =====================

const CATEGORIES_COLLECTION = 'categories'

export const getCategories = async (businessId = null) => {
    try {
        const ref = businessId
            ? collection(db, BUSINESSES_COLLECTION, businessId, CATEGORIES_SUBCOL)
            : collection(db, CATEGORIES_COLLECTION)
        const snapshot = await getDocs(ref)
        const cats = []
        snapshot.forEach(docSnap => {
            cats.push({ id: docSnap.id, ...docSnap.data() })
        })
        // opcional ordenar por order
        cats.sort((a, b) => (a.order || 0) - (b.order || 0))
        return cats
    } catch (err) {
        console.error('Error al obtener categorías:', err)
        throw err
    }
}

export const createCategory = async (name, businessId = null) => {
    try {
        const data = { name, subCategories: [], order: 0, createdAt: new Date() }
        const col = businessId
            ? collection(db, BUSINESSES_COLLECTION, businessId, CATEGORIES_SUBCOL)
            : collection(db, CATEGORIES_COLLECTION)
        const docRef = await addDoc(col, data)
        return { id: docRef.id, ...data }
    } catch (err) {
        console.error('Error al crear categoría:', err)
        throw err
    }
}

export const addSubCategory = async (categoryId, subName, businessId = null) => {
    try {
        const catRef = businessId
            ? doc(db, BUSINESSES_COLLECTION, businessId, CATEGORIES_SUBCOL, categoryId)
            : doc(db, CATEGORIES_COLLECTION, categoryId)
        await updateDoc(catRef, {
            subCategories: arrayUnion(subName)
        })
    } catch (err) {
        console.error('Error al agregar subcategoría:', err)
        throw err
    }
}

export const deleteCategory = async (categoryId, businessId = null) => {
    try {
        const ref = businessId
            ? doc(db, BUSINESSES_COLLECTION, businessId, CATEGORIES_SUBCOL, categoryId)
            : doc(db, CATEGORIES_COLLECTION, categoryId)
        await deleteDoc(ref)
    } catch (err) {
        console.error('Error al eliminar categoría:', err)
        throw err
    }
}

export const updateCategory = async (categoryId, newName, businessId = null) => {
    try {
        const ref = businessId
            ? doc(db, BUSINESSES_COLLECTION, businessId, CATEGORIES_SUBCOL, categoryId)
            : doc(db, CATEGORIES_COLLECTION, categoryId)
        await updateDoc(ref, { name: newName, updatedAt: new Date() })
    } catch (err) {
        console.error('Error al actualizar categoría:', err)
        throw err
    }
}

export const removeSubCategory = async (categoryId, subName, businessId = null) => {
    try {
        const catRef = businessId
            ? doc(db, BUSINESSES_COLLECTION, businessId, CATEGORIES_SUBCOL, categoryId)
            : doc(db, CATEGORIES_COLLECTION, categoryId)

        const catSnap = await getDoc(catRef);
        if (catSnap.exists()) {
            const currentSubs = catSnap.data().subCategories || [];
            const newSubs = currentSubs.filter(s => s !== subName);
            await updateDoc(catRef, { subCategories: newSubs });
        }
    } catch (err) {
        console.error('Error al eliminar subcategoría:', err)
        throw err
    }
}

// =====================
// SERVICIOS DE VARIANTES (material/color/talle)
// =====================

export const getVariants = async (businessId) => {
    if (!businessId) {
        console.warn('getVariants llamado sin businessId en contexto multitienda');
        return [];
    }
    try {
        const ref = collection(db, BUSINESSES_COLLECTION, businessId, VARIANTS_SUBCOL)
        const snapshot = await getDocs(ref)
        const items = []
        snapshot.forEach(docSnap => items.push({ id: docSnap.id, ...docSnap.data() }))
        return items
    } catch (err) {
        console.error('Error al obtener variantes:', err)
        throw err
    }
}

export const createVariant = async (type, value, businessId) => {
    if (!businessId) throw new Error('businessId es requerido para crear variantes');
    try {
        const data = { type, value, createdAt: new Date() }
        const col = collection(db, BUSINESSES_COLLECTION, businessId, VARIANTS_SUBCOL)
        const docRef = await addDoc(col, data)
        return { id: docRef.id, ...data }
    } catch (err) {
        console.error('Error al crear variante:', err)
        throw err
    }
}

export const deleteVariant = async (variantId, businessId = null) => {
    try {
        const ref = businessId
            ? doc(db, BUSINESSES_COLLECTION, businessId, VARIANTS_SUBCOL, variantId)
            : doc(db, VARIANTS_SUBCOL, variantId)
        await deleteDoc(ref)
    } catch (err) {
        console.error('Error al eliminar variante:', err)
        throw err
    }
}

export const getVariantTypes = async (businessId) => {
    if (!businessId) return [];
    try {
        const ref = collection(db, BUSINESSES_COLLECTION, businessId, VARIANT_TYPES_SUBCOL)
        const snapshot = await getDocs(ref)
        const items = []
        snapshot.forEach(docSnap => items.push({ id: docSnap.id, ...docSnap.data() }))
        return items
    } catch (err) {
        console.error('Error al obtener tipos de variantes:', err)
        throw err
    }
}

export const createVariantType = async (name, businessId) => {
    if (!businessId) throw new Error('businessId es requerido para crear tipos de variantes');
    try {
        const id = slugify(name)
        const data = { name, id, type: 'select', createdAt: new Date() }
        const col = collection(db, BUSINESSES_COLLECTION, businessId, VARIANT_TYPES_SUBCOL)
        const docRef = await addDoc(col, data)
        return { id: docRef.id, ...data }
    } catch (err) {
        console.error('Error al crear tipo de variante:', err)
        throw err
    }
}

/**
 * Seed inicial de variantes desde JSON a Firestore para un negocio
 */
export const seedVariantsFromJSON = async (variantsJson, businessId) => {
    if (!businessId) return;
    try {
        console.log('Iniciando seed de variantes para el negocio:', businessId);

        // 1. Obtener tipos existentes para no duplicar
        const existingTypes = await getVariantTypes(businessId);
        const existingTypeIds = existingTypes.map(t => t.id);

        for (const vType of variantsJson) {
            // Solo si no existe ya
            if (!existingTypeIds.includes(vType.id)) {
                console.log(`Creando tipo de variante: ${vType.name}`);
                await createVariantType(vType.name, businessId);

                // Si tiene valores predefinidos, cargarlos
                if (vType.values && vType.values.length > 0) {
                    for (const vVal of vType.values) {
                        await createVariant(vType.id, vVal.value, businessId);
                    }
                }
            }
        }
        console.log('Seed de variantes completado');
    } catch (error) {
        console.error('Error en seed de variantes:', error);
    }
}

export const deleteVariantType = async (typeDocId, businessId = null) => {
    try {
        const ref = businessId
            ? doc(db, BUSINESSES_COLLECTION, businessId, VARIANT_TYPES_SUBCOL, typeDocId)
            : doc(db, VARIANT_TYPES_SUBCOL, typeDocId)
        await deleteDoc(ref)
    } catch (err) {
    }
}

export const updateBusiness = async (businessId, businessData) => {
    if (!businessId) throw new Error('businessId es requerido');
    try {
        const businessRef = doc(db, BUSINESSES_COLLECTION, businessId);
        const dataToUpdate = {
            ...businessData,
            updatedAt: new Date()
        };

        if (dataToUpdate.slug) {
            dataToUpdate.slug = dataToUpdate.slug.toLowerCase();
        }

        await updateDoc(businessRef, dataToUpdate);
        console.log('[updateBusiness] Datos del negocio actualizados:', businessId);
        return true;
    } catch (error) {
        console.error('[updateBusiness] Error:', error);
        throw error;
    }
}

export const updateVariantType = async (typeDocId, newName, businessId) => {
    if (!businessId) throw new Error('businessId es requerido');
    try {
        const ref = doc(db, BUSINESSES_COLLECTION, businessId, VARIANT_TYPES_SUBCOL, typeDocId)
        await updateDoc(ref, { name: newName, updatedAt: new Date() })
    } catch (err) {
        console.error('Error al actualizar tipo de variante:', err)
        throw err
    }
}

export const updateVariantValue = async (variantId, newValue, businessId) => {
    if (!businessId) throw new Error('businessId es requerido');
    try {
        const ref = doc(db, BUSINESSES_COLLECTION, businessId, VARIANTS_SUBCOL, variantId)
        await updateDoc(ref, { value: newValue, updatedAt: new Date() })
    } catch (err) {
        console.error('Error al actualizar valor de variante:', err)
        throw err
    }
}

// =====================
// SINCRONIZACIÓN INICIAL
// =====================

export const syncInitialData = async (productsJson, pricesJson, businessId = null) => {
    try {
        console.log('Sincronizando datos iniciales con Firestore...')

        // Sincronizar precios (no cuestione de negocio por ahora)
        await updatePricesFromJSON(pricesJson)

        // Sincronizar productos
        const existingProducts = await getProducts(businessId)

        if (existingProducts.length === 0 && productsJson.data.products) {
            console.log('Cargando productos iniciales...')

            for (const product of productsJson.data.products) {
                const { id, ...productData } = product
                await addProduct(productData, businessId)
            }
        }

        console.log('Sincronización completada')
    } catch (error) {
        console.error('Error en sincronización inicial:', error)
        throw error
    }
}
