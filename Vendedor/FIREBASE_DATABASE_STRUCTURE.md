# 🗂️ Estructura de la Base de Datos Firebase (Firestore)

Este documento describe las colecciones y documentos que utiliza la aplicación de administración de Arneses.

---

## 1. Colección `products`
Históricamente guarda todos los productos en un único nodo global.

> 🔁 **Actualización multi‑tienda:** cuando la plataforma trabaja con múltiples
> negocios, los productos se almacenan dentro de un negocio concreto en la ruta:
> `businesses/{businessId}/products/{productId}`. Los métodos de servicio aceptan
> un parámetro opcional `businessId` para apuntar al subcolección correcta.


> ⚠️ Se complementa con una colección global `categories` donde se guardan
> las categorías y subcategorías disponibles. Esta colección se utiliza en el
> formulario de creación de producto para poblar los menús desplegables.


### 📁 Documento típico
```json
{
  "id": "5f7a1e2d3c4b",
  "name": "Modelo 1",
  "slug": "modelo-1-5f7a1e2d",
  "category": "ARNESES DE PECHO",
  "subCategory": "Top",
  "material": "Ecocuero",
  "price": 13000,
  "currency": "ARS",
  "description": "Arnes de pecho Modelo 1 - Diseño elegante y cómodo",
  "inStock": true,
  "featured": false,
  "images": [
    "https://res.cloudinary.com/.../imagen1.jpg",
    "https://res.cloudinary.com/.../imagen2.jpg"
  ],
  "availableSizes": ["Confección a medida"],
  "createdAt": "2026-02-25T12:00:00Z",
  "updatedAt": "2026-02-25T12:00:00Z"
}
```

### 🔗 Índice/ID
- El `id` es el identificador del documento generado por Firestore (string).
- Se utiliza también para generar rutas de edición y como `productId` en la aplicación.

### 📝 Campos
| Campo           | Tipo      | Requerido | Detalle |
|-----------------|-----------|-----------|---------|
| id              | string    | —         | ID Firestore (string) |
| name            | string    | ✅        | Nombre del producto |
| slug            | string    | —         | Generado automáticamente (`slugify(name)-id8`) |
| category        | string    | ✅        | Categoría principal |
| subCategory     | string    | —         | (Top, Bottom, etc.) |
| material        | string    | —         | Material del producto |
| price           | number    | ✅        | Precio numérico |
| currency        | string    | —         | "ARS" o "USD" |
| description     | string    | —         | Descripción larga |
| categoryId      | string    | —         | Referencia a categoría (en esquema multitienda) |
| inStock         | boolean   | —         | Disponible en inventario |
| isActive        | boolean   | —         | Marcar producto activo/inactivo |
| featured        | boolean   | —         | Producto destacado |
| images          | array     | —         | URLs (Cloudinary) |
| availableSizes  | array     | —         | Tallas disponibles |
| createdAt       | timestamp | —         | Fecha de creación |
| updatedAt       | timestamp | —         | Fecha de última edición |

### 🛠️ Operaciones de ejemplo
- `getProducts()` retorna todos los documentos ordenados por `createdAt`.
- `addProduct(data)` crea y genera el slug automáticamente.
- `updateProduct(id, data)` actualiza campos y regenera slug si cambia el nombre.
- `deleteProduct(id)` elimina el documento.

---

## 2. Colección `categories`
En la versión global existía una colección separada de categorías; sin embargo,
para cada negocio debería existir su propia subcolección situada en:
`businesses/{businessId}/categories/{categoryId}`.

Los servicios también admiten un `businessId` opcional para leer o escribir
categorías dentro del comercio correspondiente. La colección global de
categorías puede mantenerse como respaldo o migración, pero no es necesaria
cuando se trabaja sólo con subcolecciones de negocio.

Define las categorías usadas por los productos.

### 📁 Documento típico
```json
{
  "name": "ARNESES DE PECHO",
  "order": 1,
  "subCategories": ["Top","Bottom","Accesorio"],
  "createdAt": "2026-02-26T10:00:00Z"
}
```

### 📝 Campos
| Campo         | Tipo      | Requerido | Detalle |
|---------------|-----------|-----------|---------|
| name          | string    | ✅        | Nombre de la categoría |
| subCategories | array     | —         | Lista de subcategorías permitidas |
| order         | number    | —         | Orden para mostrar (opcional) |
| createdAt     | timestamp | —         | Fecha de creación |

### 🛠️ Operaciones de ejemplo
- `getCategories(businessId?)` obtiene todos los documentos ordenados por `order` (si se pasa `businessId` accede a la subcolección del negocio).
- `createCategory(name, businessId?)` crea una nueva categoría vacía.
- `addSubCategory(categoryId, subName, businessId?)` agrega una subcategoría existente.

Para sincronizaciones iniciales también existe `syncInitialData(productsJson, pricesJson, businessId?)` que inserta en el negocio especificado.

---

## 3. Colección `prices`
Guarda listas de precios por categoría y modelo.

---

## 4. Colección `heroSlider`
Cada negocio puede tener una subcolección `homepage/{docId}/heroSlider` (se usa un documento fijo `main` dentro de `homepage`) con los elementos
que aparecerán en el banner principal de la tienda. Esto agrupa el slider junto
a otras posibles configuraciones de la página principal.
Los documentos se ordenan mediante un campo `order` y contienen la URL de la imagen almacenada
en Cloudinary.

### 📁 Documento típico
```json
{
  "imageUrl": "https://res.cloudinary.com/.../heroslider/slide1.jpg",
  "order": 0,
  "title": "Texto principal",
  "subtitle": "Texto secundario",
  "ctaText": "Ver colección",
  "ctaHref": "/productos",
  "external": false,
  "createdAt": "2026-03-04T12:34:56Z"
}
```

### 📝 Campos
| Campo     | Tipo      | Requerido | Detalle |
|-----------|-----------|-----------|---------|
| imageUrl  | string    | ✅        | URL de la imagen en Cloudinary |
| order     | number    | ✅        | Posición en el slider (cero-index) |
| title     | string    | —         | Título mostrado sobre la imagen |
| subtitle  | string    | —         | Subtítulo opcional |
| ctaText   | string    | —         | Texto del botón de llamada a acción |
| ctaHref   | string    | —         | URL o ruta para CTA |
| external  | boolean   | —         | Si el enlace es externo (abre en nueva pestaña) |
| createdAt | timestamp | —         | Fecha de creación | 

### 🛠️ Operaciones de ejemplo
- `getHeroSlides(businessId)` retorna los slides ordenados por `order`.
- `addHeroSlide(businessId, slideData)` agrega un nuevo elemento.
- `updateHeroSlide(businessId, slideId, updates)` modifica un slide existente.
- `deleteHeroSlide(businessId, slideId)` elimina un slide.

### 📁 Documento típico
```json
{
  "category": "ARNESES DE PECHO",
  "models": {
    "Modelo 1": 13000,
    "Modelo 2": 15000
  },
  "createdAt": "2026-02-20T08:30:00Z",
  "updatedAt": "2026-02-25T12:10:00Z"
}
```

### 🔗 Índice/ID
- El documento se identifica por el valor de `category`.
- Esto permite leer/actualizar directamente con `doc(db, 'prices', category)`.

### 📝 Campos
| Campo     | Tipo      | Requerido | Detalle |
|-----------|-----------|-----------|---------|
| category  | string    | ✅        | Nombre de la categoría (ej. "ARNESES") |
| models    | object    | ✅        | Mapa `modelo -> precio` |
| createdAt | timestamp | —         | Fecha de creación |
| updatedAt | timestamp | —         | Fecha de última edición |

### 🛠️ Operaciones de ejemplo
- `getPrices()` devuelve un objeto con todas las categorías y sus modelos.
- `updatePrices(category, models)` actualiza o crea un documento.
- `updateSinglePrice(category, modelName, newPrice)` modifica un precio puntual.

---

## 3. Otras colecciones / servicios
- **Usuarios (Auth)**: La aplicación utiliza Firebase Authentication para iniciar sesión.
  Los datos de usuario no se almacenan en Firestore, sólo en el servicio de Auth.
- **Migraciones / Sincronizaciones**: El `syncService` importa datos desde `public/products.json`.

---

## 4. Estructura de datos multitienda (`businesses`)

Esta estructura alternativa agrupa los datos por negocio, útil si la plataforma administra varios comercios.
Cada documento bajo `businesses` representa una tienda con sus propios productos, categorías y (en el futuro) pedidos.

### 📁 Jerarquía de ejemplo
```
businesses (collection)
   └── businessId (document)
         ├── name
         ├── slug
         ├── logo
         ├── description
         ├── contact:
         │      ├── whatsapp
         │      ├── instagram
         │      └── email
         ├── theme:
         │      ├── primaryColor
         │      └── secondaryColor
         ├── createdAt
         ├── ownerId
         ├── homepage (subcolección)
         │      └── main (documento)
         │            ├── heroSlider (subcolección)
         │            │      └── slideId
         │            │            ├── imageUrl
         │            ├── order
         │            ├── title
         │            ├── subtitle
         │            ├── ctaText
         │            ├── ctaHref
         │            ├── external
         │            └── createdAt
         │
         ├── products (subcollection)
         │      └── productId
         │            ├── name
         │            ├── description
         │            ├── price
         │            ├── images: []
         │            ├── categoryId
         │            ├── material
         │            ├── colors: []            // múltiples colores permitidos (anteriormente "color")
         │            ├── availableSizes: []
         │            ├── stock
         │            ├── isActive
         │            └── createdAt
         │
         ├── categories (subcollection)
         │      └── categoryId
         │            ├── name
         │            ├── order
         │
         ├── variants (subcollection)  // materiales/colores/talles disponibles
         │      └── variantId
         │            ├── type         // "material" | "color" | "size"
         │            ├── value
         │            └── createdAt
         │
         └── orders (opcional futuro)
         ├── credentials (subcollection)
         │      └── authId (document auto-generado)
         │            ├── email
         │            ├── passwordHash
         │            └── createdAt
```


### 📝 Campos clave
| Campo                | Tipo      | Descripción |
|----------------------|-----------|-------------|
| name                 | string    | Nombre comercial |
| slug                 | string    | URL amigable |
| logo                 | string    | URL al logo |
| description          | string    | Descripción breve |
| contact.whatsapp     | string    | Número de WhatsApp |
| contact.instagram    | string    | Usuario de Instagram |
| contact.email        | string    | Correo de contacto |
| theme.primaryColor   | string    | Color principal del tema |
| theme.secondaryColor | string    | Color secundario |
| createdAt            | timestamp | Fecha de creación del negocio |
| ownerId              | string    | UID del propietario/administrador |

Las subcolecciones `products` y `categories` usan estructuras similares a las descritas en las secciones previas, pero scoped por comercio.

> 📌 *`orders`* se planea para almacenar pedidos futuros por negocio; la estructura será idéntica a la colección de órdenes global estándar.

---

## 🔐 Reglas sugeridas
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // colecciones globales
    match /products/{docId} {
      allow read;
      allow create, update, delete: if request.auth != null;
    }
    match /prices/{docId} {
      allow read;
      allow create, update, delete: if request.auth != null;
    }

    // estructura multitienda
    match /businesses/{bizId} {
      allow read;
      allow create: if request.auth != null;
      allow update, delete: if request.auth.uid == resource.data.ownerId;

      // subcolecciones de cada negocio
      match /products/{prodId} {
        allow read;
        allow write: if request.auth != null &&
                     request.auth.uid == get(/databases/$(database)/documents/businesses/$(bizId)).data.ownerId;
      }
      match /categories/{catId} {
        allow read;
        allow write: if request.auth != null &&
                     request.auth.uid == get(/databases/$(database)/documents/businesses/$(bizId)).data.ownerId;
      }
      match /variants/{varId} {
        allow read;
        allow write: if request.auth != null &&
                     request.auth.uid == get(/databases/$(database)/documents/businesses/$(bizId)).data.ownerId;
      }
      match /variant_types/{typeId} {
        allow read;
        allow write: if request.auth != null &&
                     request.auth.uid == get(/databases/$(database)/documents/businesses/$(bizId)).data.ownerId;
      }
      match /credentials/{credId} {
        // datos sensibles, nunca expuestos al cliente
        allow create: if request.auth != null &&
                     request.auth.uid == get(/databases/$(database)/documents/businesses/$(bizId)).data.ownerId;
        allow read, update, delete: if false;
      }

      // home page configuration (hero slider, etc.)
      match /homepage/{pageId}/heroSlider/{slideId} {
        allow read: if true; // público para el frontend
        allow write: if request.auth != null &&
                     request.auth.uid == get(/databases/$(database)/documents/businesses/$(bizId)).data.ownerId;
      }

      // orders se añadirá más adelante con reglas similares
    }
  }
}
```

> ⚠️ Recuerda adaptar las reglas para producción: comprobar campos como `isActive`, validar datos y aplicar `request.auth != null` donde haga falta.


> ✅ Con estas reglas sólo usuarios autenticados pueden escribir, la lectura es pública.

---

## 📌 Notas finales
- Muchos campos se procesan/normalizan en los servicios (`firestoreService.js`).
- El `slug` ya no se ingresa manualmente; es un valor legible para URL generado automáticamente.

Este documento resume la arquitectura de datos usada por la app Vite‑React. ¡Úsalo como referencia al trabajar con Firestore!