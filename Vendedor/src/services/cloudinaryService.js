import imageCompression from "browser-image-compression";

/**
 * Genera un slug único para el producto (nombre + UUID corto)
 * @param {string} productName - Nombre del producto
 * @param {string} productId - ID único del producto
 * @returns {string} Slug en formato: nombre-del-producto-uuid123
 */
function generateProductSlug(productName = "producto", productId = "") {
    // Generar UUID corto (8 caracteres)
    const shortUUID = Math.random().toString(36).substr(2, 8);

    // Crear slug del nombre (minúsculas, sin espacios, caracteres especiales)
    const nameSlug = productName
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]/g, "-") // Reemplazar caracteres especiales con guiones
        .replace(/-+/g, "-") // Eliminar guiones múltiples
        .substring(0, 30); // Limitar a 30 caracteres

    // Combinar: nombre-uuid
    const finalSlug = `${nameSlug}-${shortUUID}`;
    return finalSlug;
}

/**
 * Sube una imagen a Cloudinary en la carpeta {businessName}/products/{userId}/{productoFolder}
 * @param {File|Blob} fileBlob - Archivo de imagen
 * @param {string} uid - ID del usuario (para organizar subcarpeta dentro de products)
 * @param {string} productName - Nombre del producto (para crear subcarpeta del producto)
 * @param {string} productId - ID único del producto
 * @param {string} businessName - Nombre del negocio para la carpeta raíz
 * @param {string} resourceType - Tipo de recurso (products, profile, branding, etc.) Default: 'products'
 * @returns {Promise<string>} URL segura de la imagen
 */
export async function uploadImageToCloudinary(fileBlob, uid = "admin", productName = "producto", productId = "", businessName = "Mi-tienda-2026", resourceType = "products") {
    if (!fileBlob) {
        throw new Error("No se recibió imagen para subir.");
    }

    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
        throw new Error(
            "Faltan credenciales de Cloudinary. Configura VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET en .env.local"
        );
    }

    try {
        // Validar que sea una imagen
        if (!fileBlob.type.startsWith("image/")) {
            throw new Error("El archivo debe ser una imagen (JPG, PNG, WebP, GIF).");
        }

        // Validar tamaño máximo antes de comprimir
        const MAX_SIZE_MB = 5; // 5MB máximo
        if (fileBlob.size > MAX_SIZE_MB * 1024 * 1024) {
            throw new Error(`La imagen no puede ser mayor a ${MAX_SIZE_MB}MB.`);
        }

        // Comprimir imagen
        console.log("🔄 Comprimiendo imagen...");
        const compressedImage = await imageCompression(fileBlob, {
            maxSizeMB: 1, // Máximo 1MB después de comprimir
            maxWidthOrHeight: 1500, // Máximo 1500px de ancho o alto
            useWebWorker: true,
            fileType: "image/jpeg", // Convertir a JPEG para mejor compresión
        });

        console.log(
            `✅ Imagen comprimida: ${(fileBlob.size / 1024).toFixed(2)}KB → ${(compressedImage.size / 1024).toFixed(2)}KB`
        );

        // Generar slug único del producto (nombre + UUID)
        const productSlug = generateProductSlug(productName, productId);

        // Estructura solicitada: {businessName}/products/{productSlug}
        // Filename: {timestamp-random}
        const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Crear FormData para enviar a Cloudinary
        const formData = new FormData();
        // Usar un nombre de archivo real en el append para evitar que aparezca como "blob"
        // y para que Cloudinary maneje correctamente la extensión si fuera necesario.
        formData.append("file", compressedImage, `${fileName}.jpg`);
        formData.append("upload_preset", uploadPreset);

        // Limpiar para usar como carpeta
        const cleanBusinessName = businessName
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]/g, "-")
            .replace(/-+/g, "-");

        const folderPath = resourceType === 'products'
            ? `${cleanBusinessName}/products/${productSlug}`
            : `${cleanBusinessName}/${resourceType}`;

        formData.append("folder", folderPath);
        formData.append("public_id", fileName);

        console.log(`📁 Carpeta destino: ${folderPath}`);
        console.log(`🆔 Public ID (filename): ${fileName}`);

        // Subir a Cloudinary
        console.log("📤 Subiendo a Cloudinary...");
        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            {
                method: "POST",
                body: formData,
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error?.message || "Error al subir imagen a Cloudinary");
        }

        console.log("✅ Imagen subida exitosamente");
        console.log("🔗 URL:", result.secure_url);
        console.log("📂 Ruta completa:", result.public_id);
        return result.secure_url; // Retornar URL segura con HTTPS
    } catch (error) {
        console.error("❌ Error al subir imagen:", error);
        throw error;
    }
}

/**
 * Elimina una imagen de Cloudinary por URL
 * (Requiere implementación en backend por seguridad)
 * @param {string} imageUrl - URL de la imagen
 * @returns {Promise<void>}
 */
export async function deleteImageFromCloudinary(imageUrl) {
    // Esta función requeriría el API SECRET de Cloudinary
    // Por seguridad, se debe hacer desde el backend
    console.warn(
        "⚠️ La eliminación de imágenes debe hacerse desde el backend por seguridad"
    );
}

/**
 * Optimiza una URL de Cloudinary con transformaciones
 * @param {string} imageUrl - URL de la imagen
 * @param {Object} options - Opciones de transformación
 * @returns {string} URL optimizada
 */
export function optimizeCloudinaryUrl(
    imageUrl,
    options = { quality: "auto", format: "auto", crop: "fill", gravity: "auto" }
) {
    if (!imageUrl || !imageUrl.includes("cloudinary")) {
        return imageUrl;
    }

    // Insertar transformaciones en la URL
    const { quality, format, crop, gravity } = options;
    const transformations = `q_${quality},f_${format},c_${crop},g_${gravity}`;

    // Ejemplo: https://res.cloudinary.com/.../upload/...
    // Inserta después de "/upload/": res.cloudinary.com/.../upload/transformations/image.jpg
    return imageUrl.replace("/upload/", `/upload/${transformations}/`);
}
