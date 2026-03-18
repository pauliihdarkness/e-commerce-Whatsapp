# Panel de Administración - Catálogo Arneses (con Firestore)

Aplicación Vite + React para gestionar el catálogo de productos y precios usando Firestore como base de datos.

## ✨ Características

- ✅ **Gestión de Productos**: Crear, editar y eliminar productos en tiempo real
- ✅ **Gestión de Precios**: Actualizar precios por categoría
- ✅ **Almacenamiento en la Nube**: Firebase Firestore + Storage
- ✅ **Carga de Imágenes**: Subir a Firebase Storage automáticamente
- ✅ **Interfaz Responsiva**: Diseño moderno y adaptable a todos los dispositivos
- ✅ **Sincronización en Tiempo Real**: Los cambios se guardan inmediatamente
- ✅ **Validaciones**: Formularios validados en tiempo real
- ✅ **Multi‑tienda**: Creación de negocios con datos y credenciales en subcolecciones
- ✅ **Variantes**: Material, color y talles como subcolección administrativa por negocio

## 🚀 Inicio Rápido

### 1. Clonar el proyecto
```bash
git clone <tu-repo>
cd Vendedor
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar Firebase (IMPORTANTE)
Sigue las instrucciones en [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)

Crea un archivo `.env.local`:
```bash
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Ejecutar el servidor de desarrollo
```bash
npm run dev
```

Abre en el navegador: `http://localhost:5173/`

## 📁 Estructura del Proyecto

```
Vendedor/
├── src/
│   ├── components/
│   │   ├── ProductManager.jsx & .css     # Gestor de productos
│   │   ├── ProductForm.jsx & .css        # Formulario de producto
│   │   ├── ProductList.jsx & .css        # Lista de productos
│   │   ├── PriceManager.jsx & .css       # Gestor de precios
│   │   └── PriceEditor.jsx & .css        # Editor de precios
│   ├── config/
│   │   └── firebase.js                   # Configuración de Firebase
│   ├── services/
│   │   └── firestoreService.js           # Servicios de Firestore
│   ├── App.jsx & .css                    # Componente principal
│   ├── main.jsx                          # Punto de entrada
│   └── index.css                         # Estilos globales
├── package.json
├── vite.config.js
├── index.html
├── .env.local.example                    # Credenciales (plantilla)
├── FIREBASE_SETUP.md                     # Instrucciones de configuración
├── README.md
└── .gitignore
```

## 🎯 Comandos Disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor en http://localhost:5173

# Producción
npm run build        # Construye para producción
npm run preview      # Previsualiza la build de producción
```

## 📚 Uso de la Aplicación

### Gestionar Productos

1. **Crear Producto**: Haz clic en "+ Nuevo Producto" (también puede gestionarse por negocio una vez creado). El sistema intentará determinar automáticamente el `businessId` asociado al usuario autenticado; si existe se guardará en `businesses/{businessId}/products` y las categorías provendrán de `businesses/{businessId}/categories`. Si no hay negocio, se utilizarán las colecciones globales (`products`, `categories`).
2. **Completa el formulario**:
   - Nombre (requerido)
   - Slug (URL friendly)
   - Categoría (se carga desde Firestore; puedes crear nuevas categorías y subcategorías vía los botones `+`)
   - Material (lista de variantes que puede ampliarse con el botón `+`)
   - Colores (selección múltiple, opcional; se cargan de variantes y pueden agregarse)
   - Talles (selección múltiple, se cargan de variantes y pueden agregarse)
   - Precio (requerido)
   - Descripción
   - Imágenes (se suben automáticamente a Storage)
   - En Stock / Destacado

3. **Guardar**: Los cambios se sincronizan automáticamente con Firestore

4. **Editar/Eliminar**: Por cada producto tienes botones de edición y eliminación

### Gestionar Negocios

1. **Crear Negocio**: Navega a `/businesses/nuevo` o selecciona "Nuevo negocio" en el menú. Si acabas de crear tu usuario (signup) serás redirigido automáticamente a esta página y el campo Email se autocompletará.
2. **Completa el formulario** con nombre, contacto y credenciales.
3. **Guardar**: Se crea un documento en la colección `businesses` plus subcolección `credentials`.

### Gestionar Precios

1. **Ver Precios**: Por debajo de cada categoría hay una tabla de precios
2. **Editar Precio**: Haz clic en el ícono de lápiz, modifica y guarda
3. **Agregar Modelo**: Usa el botón "+ Agregar Nuevo Modelo"
4. **Eliminar Modelo**: Haz clic en el ícono de basura

## 🔐 Seguridad

### Firestore Security Rules
El proyecto incluye reglas de seguridad básicas:
- **Lectura pública**: Cualquiera puede ver productos y precios
- **Escritura protegida**: Solo usuarios autenticados pueden crear/editar

Para producción, considera agregar autenticación:
```javascript
// En firebase.js
import { getAuth } from 'firebase/auth'
export const auth = getAuth(app)
```

### Variables Sensibles
- ✅ Nunca commitear `.env.local`
- ✅ Usar variables de entorno para credenciales
- ✅ El archivo está en `.gitignore`

## 🚀 Despliegue

### Opción 1: Vercel (Recomendado)
```bash
npm run build
vercel
```

### Opción 2: Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

### Opción 3: Cualquier servidor web
```bash
npm run build
# Subir carpeta 'dist/' a tu servidor
```

## 📱 Compatibilidad

- ✅ Chrome, Firefox, Safari, Edge
- ✅ Desktop, Tablet, Mobile
- ✅ Responsive Design

## 🔄 Sincronización

Los datos se sincronizan automáticamente:
- **Productos**: Se guardan en Firestore al crear/editar
- **Precios**: Se actualizan en tiempo real
- **Imágenes**: Se suben a Firebase Storage

## 🐛 Solución de Problemas

**Problema**: "Cannot read property of undefined"
```
Solución: Verifica que .env.local esté configurado correctamente
```

**Problema**: Las imágenes no se suben
```
Solución: Revisa los Security Rules de Storage en Firebase Console
```

**Problema**: Firestore no guarda datos
```
Solución: Verifica los Security Rules de Firestore
```

Más detalles en [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)

## 📚 Documentación

- [Firestore Docs](https://firebase.google.com/docs/firestore)
- [Firebase Storage Docs](https://firebase.google.com/docs/storage)
- [Vite Docs](https://vitejs.dev)
- [React Docs](https://react.dev)

## 📄 Licencia

Este proyecto es código personalizado para Arneses Shop.

## 👨‍💻 Autor

Desarrollado con ❤️ para Arneses Shop

---

**¿Necesitas ayuda?** Revisa [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) para la configuración inicial.

```bash
npm run build
# Los archivos están en la carpeta 'dist/'
```

## 📝 Notas

- Las contraseñas y credenciales no se almacenan (asegurate de implementar autenticación en el backend)
- Los datos se cargan desde archivos JSON locales (integra con una base de datos real)
- Implementa CORS en tu backend para producción

## 🤝 Soporte

Para más información o ayuda, consulta la documentación de [Vite](https://vitejs.dev) y [React](https://react.dev).
