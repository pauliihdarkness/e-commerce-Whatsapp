import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App'
import ProductManager from './components/ProductManager'
import PriceManager from './components/PriceManager'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import ProductCreate from './pages/ProductCreate'
import ProductEdit from './pages/ProductEdit'
import Profile from './pages/Profile'
import Configuracion from './pages/Configuracion'
import BusinessCreate from './pages/BusinessCreate'
import ProductPreview from './pages/ProductPreview'
import CategoryManager from './pages/CategoryManager'
import HeroSliderManager from './pages/HeroSliderManager'
import VariantManager from './pages/VariantManager'
import CloudinaryTest from './pages/CloudinaryTest'
import PublicProfile from './pages/PublicProfile'
import ErrorPage from './components/ErrorPage'

// Crear router con rutas
export const router = createBrowserRouter([
    {
        path: '/login',
        element: <Login />,
        errorElement: <ErrorPage />
    },
    {
        path: '/p/:slug',
        element: <PublicProfile />,
        errorElement: <ErrorPage />
    },
    {
        path: '/',
        element: (
            <ProtectedRoute>
                <App />
            </ProtectedRoute>
        ),
        errorElement: <ErrorPage />,
        children: [
            {
                index: true,
                element: <ProductManager />
            },
            {
                path: 'productos',
                element: <ProductManager />
            },
            {
                path: 'productos/nuevo',
                element: <ProductCreate />
            },
            {
                path: 'productos/:id/editar',
                element: <ProductEdit />
            },
            {
                path: 'productos/:id/preview',
                element: <ProductPreview />
            },
            {
                path: 'categorias',
                element: <CategoryManager />
            },
            {
                path: 'hero-slider',
                element: <HeroSliderManager />
            },
            {
                path: 'variantes',
                element: <VariantManager />
            },
            {
                path: 'precios',
                element: <PriceManager />
            },
            {
                path: 'perfil/editar',
                element: <Profile />
            },
            {
                path: 'configuracion',
                element: <Configuracion />
            },
            {
                path: 'businesses/nuevo',
                element: <BusinessCreate />
            },
            {
                path: 'test-cloudinary',
                element: <CloudinaryTest />
            }
        ]
    }
])

// Componente RouterProvider
export function AppRouter() {
    return <RouterProvider router={router} />
}

export default AppRouter
